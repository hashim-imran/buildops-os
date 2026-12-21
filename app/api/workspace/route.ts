import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireServerActor } from "@/lib/server-auth";

export async function getDefaultCompanyId(): Promise<string> {
  const existing = await prisma.company.findFirst({
    where: { name: "BuildOps OS" },
    select: { id: true },
  });
  if (existing) return existing.id;

  const anyCompany = await prisma.company.findFirst({
    select: { id: true },
  });
  if (anyCompany) return anyCompany.id;

  const created = await prisma.company.create({
    data: {
      name: "BuildOps OS",
      timezone: "America/Toronto",
      currency: "USD",
    },
    select: { id: true },
  });
  return created.id;
}

async function autoClockOutCompletedShifts(companyId: string) {
  const clockedInEmps = await prisma.employee.findMany({
    where: { companyId, clockState: "CLOCKED_IN" },
  });
  if (clockedInEmps.length === 0) return;

  const now = new Date();
  const nowTime = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  for (const emp of clockedInEmps) {
    const activeLog = await prisma.timeLog.findFirst({
      where: { companyId, employeeId: emp.id, status: "ACTIVE" },
      orderBy: { createdAt: "desc" },
    });
    if (!activeLog) continue;

    const activeTask = await prisma.task.findFirst({
      where: { companyId, assignedEmployeeId: emp.id, status: { not: "DONE" } },
      orderBy: { createdAt: "desc" },
    });
    const targetHours = activeTask && activeTask.targetHours > 0 ? activeTask.targetHours : 8;
    const elapsedHours = Math.max(0, (now.getTime() - activeLog.createdAt.getTime()) / 3_600_000);
    const projectedTotal = activeLog.workedHours + elapsedHours;

    if (projectedTotal >= targetHours) {
      const addedSession = Math.max(
        0,
        Math.round((targetHours - activeLog.workedHours) * 100) / 100,
      );
      await prisma.employee.update({
        where: { id: emp.id },
        data: { clockState: "CLOCKED_OUT", lastClockAt: nowTime },
      });
      await prisma.timeLog.update({
        where: { id: activeLog.id },
        data: {
          clockOut: nowTime,
          workedHours: Math.round(targetHours * 100) / 100,
          status: "COMPLETED",
        },
      });
      if (activeTask && addedSession > 0) {
        const addedSpend = Math.round(addedSession * emp.hourlyRateUsd);
        const nextTaskWorked = Math.min(
          activeTask.targetHours,
          Math.round((activeTask.workedHours + addedSession) * 100) / 100,
        );
        await prisma.task.update({
          where: { id: activeTask.id },
          data: {
            workedHours: nextTaskWorked,
            spentUsd: activeTask.spentUsd + addedSpend,
            floorHistory: [
              ...activeTask.floorHistory,
              `Auto clocked out ${emp.name} upon completing assigned working hours (${targetHours}h)`,
            ],
          },
        });
        if (addedSpend > 0) {
          await prisma.project.updateMany({
            where: { id: activeTask.projectId, companyId },
            data: { spentUsd: { increment: addedSpend } },
          });
        }
      }
    }
  }
}

export async function loadCompanyWorkspace(companyId: string) {
  await autoClockOutCompletedShifts(companyId);
  const [
    projects,
    tasks,
    employees,
    timeLogs,
    leaveRequests,
    certifications,
    permits,
    inspections,
    dailyLogs,
    incidents,
    todos,
    scheduleEvents,
    documents,
    checklistTemplates,
    formSubmissions,
    payrollRuns,
    projectExpenses,
  ] = await Promise.all([
    prisma.project.findMany({
      where: { companyId },
      include: { buildings: { orderBy: { createdAt: "asc" } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.task.findMany({
      where: { companyId },
      orderBy: { createdAt: "desc" },
    }),
    prisma.employee.findMany({
      where: { companyId },
      orderBy: { createdAt: "desc" },
    }),
    prisma.timeLog.findMany({
      where: { companyId },
      orderBy: { createdAt: "desc" },
    }),
    prisma.leaveRequest.findMany({
      where: { companyId },
      orderBy: { createdAt: "desc" },
    }),
    prisma.certification.findMany({
      where: { companyId },
      orderBy: { createdAt: "desc" },
    }),
    prisma.permit.findMany({
      where: { companyId },
      orderBy: { createdAt: "desc" },
    }),
    prisma.inspection.findMany({
      where: { companyId },
      orderBy: { createdAt: "desc" },
    }),
    prisma.dailyLog.findMany({
      where: { companyId },
      orderBy: { createdAt: "desc" },
    }),
    prisma.incident.findMany({
      where: { companyId },
      orderBy: { createdAt: "desc" },
    }),
    prisma.todoItem.findMany({
      where: { companyId },
      orderBy: { createdAt: "desc" },
    }),
    prisma.scheduleEvent.findMany({
      where: { companyId },
      orderBy: { date: "asc" },
    }),
    prisma.siteDocument.findMany({
      where: { companyId },
      orderBy: { createdAt: "desc" },
    }),
    prisma.checklistTemplate.findMany({
      where: { companyId },
      orderBy: { createdAt: "desc" },
    }),
    prisma.formSubmission.findMany({
      where: { companyId },
      orderBy: { createdAt: "desc" },
    }),
    prisma.payrollRun.findMany({
      where: { companyId },
      include: { entries: { orderBy: { employeeName: "asc" } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.projectExpense.findMany({
      where: { companyId },
      orderBy: { date: "desc" },
    }),
  ]);

  return {
    projects,
    tasks,
    employees,
    timeLogs,
    leaveRequests,
    certifications,
    permits,
    inspections,
    dailyLogs,
    incidents,
    todos,
    scheduleEvents,
    documents,
    checklistTemplates,
    formSubmissions,
    payrollRuns,
    projectExpenses,
  };
}

export async function GET(request: NextRequest) {
  const actor = await requireServerActor(request);
  if (!actor) {
    return NextResponse.json(
      { code: "UNAUTHENTICATED", message: "Sign in required." },
      { status: 401 },
    );
  }
  try {
    const data = await loadCompanyWorkspace(actor.companyId);
    return NextResponse.json(data);
  } catch (error) {
    console.error("workspace_get_error", error);
    return NextResponse.json(
      { code: "INTERNAL_ERROR", message: "Could not load workspace data." },
      { status: 500 },
    );
  }
}
