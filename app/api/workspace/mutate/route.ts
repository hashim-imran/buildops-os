import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireServerActor } from "@/lib/server-auth";
import { loadCompanyWorkspace } from "../route";

type MutateBody = {
  action: string;
  roleMode?: "ADMIN" | "MANAGER" | "OPERATOR";
  payload?: Record<string, unknown>;
};

function parseFloorNumber(label: string): number | null {
  const match = /\d+/.exec(label.trim());
  if (!match) return null;
  const n = Number(match[0]);
  return Number.isInteger(n) && n >= 1 ? n : null;
}

function formatHoursShort(hours: number): string {
  const totalMins = Math.max(0, Math.round(hours * 60));
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export async function POST(request: NextRequest) {
  const actor = await requireServerActor(request);
  if (!actor) {
    return NextResponse.json(
      { code: "UNAUTHENTICATED", message: "Sign in required." },
      { status: 401 },
    );
  }

  let body: MutateBody;
  try {
    body = (await request.json()) as MutateBody;
  } catch {
    return NextResponse.json(
      { code: "VALIDATION_FAILED", message: "Invalid JSON." },
      { status: 400 },
    );
  }

  const p = body.payload ?? {};
  // Only a real server-authenticated ADMIN may preview Manager/Operator role views; others are strictly bound to actor.role
  const role = actor.role === "ADMIN" ? (body.roleMode ?? "ADMIN") : actor.role;
  const cid = actor.companyId;
  const isAdmin = role === "ADMIN";
  const isManagerOrAdmin = role === "ADMIN" || role === "MANAGER";

  try {
    switch (body.action) {
      case "addProject": {
        if (!isManagerOrAdmin) {
          return NextResponse.json({ code: "FORBIDDEN" }, { status: 403 });
        }
        await prisma.project.create({
          data: {
            companyId: cid,
            code: String(p.code ?? "").toUpperCase(),
            name: String(p.name ?? ""),
            location: String(p.location ?? "Toronto, ON"),
            status: "ACTIVE",
            budgetUsd: Number(p.budgetUsd ?? 0),
            spentUsd: 0,
            buildings: {
              create: [
                {
                  name: String(p.buildingName ?? "Main Building"),
                  address: String(p.buildingAddress ?? "Site Address"),
                  floors: Math.max(1, Number(p.floors ?? 1)),
                },
              ],
            },
          },
        });
        break;
      }

      case "deleteProject": {
        if (!isAdmin) {
          return NextResponse.json({ code: "FORBIDDEN" }, { status: 403 });
        }
        await prisma.project.deleteMany({
          where: { id: String(p.projectId ?? ""), companyId: cid },
        });
        break;
      }

      case "addBuilding": {
        if (!isManagerOrAdmin) {
          return NextResponse.json({ code: "FORBIDDEN" }, { status: 403 });
        }
        const proj = await prisma.project.findFirst({
          where: { id: String(p.projectId ?? ""), companyId: cid },
        });
        if (proj) {
          await prisma.building.create({
            data: {
              projectId: proj.id,
              name: String(p.name ?? "New Building"),
              address: String(p.address ?? "Site Wing"),
              floors: Math.max(1, Number(p.floors ?? 1)),
            },
          });
        }
        break;
      }

      case "deleteBuilding": {
        if (!isManagerOrAdmin) {
          return NextResponse.json({ code: "FORBIDDEN" }, { status: 403 });
        }
        const bId = String(p.buildingId ?? "");
        const bldg = await prisma.building.findFirst({
          where: { id: bId, project: { companyId: cid } },
        });
        if (bldg) {
          await prisma.task.deleteMany({
            where: { buildingId: bldg.id, companyId: cid },
          });
          await prisma.building.delete({ where: { id: bldg.id } });
        }
        break;
      }

      case "addTask": {
        if (!isManagerOrAdmin) {
          return NextResponse.json({ code: "FORBIDDEN" }, { status: 403 });
        }
        const bId = String(p.buildingId ?? "");
        const bldg = await prisma.building.findFirst({
          where: { id: bId, project: { companyId: cid } },
        });
        if (!bldg) {
          return NextResponse.json(
            { code: "INVALID_BUILDING", message: "Selected building not found." },
            { status: 400 },
          );
        }
        const rawFloor = String(p.floor ?? "Floor 1");
        const floorNum = parseFloorNumber(rawFloor);
        if (!floorNum || floorNum > bldg.floors) {
          return NextResponse.json(
            {
              code: "INVALID_FLOOR",
              message: `Floor must be between Floor 1 and Floor ${bldg.floors}.`,
            },
            { status: 400 },
          );
        }
        const floor = `Floor ${floorNum}`;
        const title = String(p.title ?? "");
        const targetHours = Number(p.targetHours ?? 40);
        let budgetUsd = Number(p.budgetUsd ?? 0);
        let spentUsd = Number(p.spentUsd ?? 0);

        // Floor Budget Exhausted Check: if existing tasks on this building+floor exhausted 100% of budget,
        // block new tasks unless an ADMIN explicitly approves an override!
        const existingFloorTasks = await prisma.task.findMany({
          where: { companyId: cid, buildingId: bldg.id, floor },
          select: { budgetUsd: true, spentUsd: true },
        });
        const floorBudgetSum = existingFloorTasks.reduce((s, t) => s + t.budgetUsd, 0);
        const floorSpentSum = existingFloorTasks.reduce((s, t) => s + t.spentUsd, 0);
        const floorExhausted =
          existingFloorTasks.length > 0 && floorBudgetSum > 0 && floorSpentSum >= floorBudgetSum;

        if (floorExhausted) {
          const adminApproved = isAdmin && p.adminBudgetOverride === true;
          if (!adminApproved) {
            return NextResponse.json(
              {
                code: "FLOOR_BUDGET_EXHAUSTED",
                message: `Budget for ${bldg.name} • ${floor} is exhausted ($${floorSpentSum.toLocaleString()} / $${floorBudgetSum.toLocaleString()}). Only an Admin can approve additional tasks on this floor.`,
              },
              { status: 403 },
            );
          }
        }

        let initialHistory = [
          `Started on ${floor} (${formatHoursShort(targetHours)} target • $${budgetUsd.toLocaleString()} budget)${
            floorExhausted ? " • Admin budget override approved" : ""
          }`,
        ];

        const handoff = p.handoff as
          | {
              mode?: "COMPLETED_EARLY" | "SKIPPED_URGENT";
              previousTaskId?: string;
              reason?: string;
            }
          | undefined;

        if (handoff?.previousTaskId && handoff.mode) {
          const prevTask = await prisma.task.findFirst({
            where: { id: String(handoff.previousTaskId), companyId: cid },
          });
          if (prevTask) {
            const prevWorked = formatHoursShort(prevTask.workedHours);
            const prevRemaining = formatHoursShort(
              Math.max(0, prevTask.targetHours - prevTask.workedHours),
            );
            const reason = String(handoff.reason ?? "").trim() || "Priority site reassignment";

            if (handoff.mode === "COMPLETED_EARLY") {
              await prisma.task.update({
                where: { id: prevTask.id },
                data: {
                  status: "DONE",
                  floorHistory: [
                    ...prevTask.floorHistory,
                    `Completed early in ${prevWorked} (${prevRemaining} under target) before switching to '${title}'.`,
                  ],
                },
              });
              initialHistory = [
                `Started on ${floor} after completing '${prevTask.title}' early (${prevWorked} worked) • ${formatHoursShort(targetHours)} target • $${budgetUsd.toLocaleString()} budget`,
              ];
            } else if (handoff.mode === "SKIPPED_URGENT") {
              budgetUsd = prevTask.budgetUsd;
              spentUsd = prevTask.spentUsd;
              await prisma.task.update({
                where: { id: prevTask.id },
                data: {
                  status: "OPEN",
                  floorHistory: [
                    ...prevTask.floorHistory,
                    `Paused/Skipped at ${prevWorked} worked (${prevRemaining} remaining) for urgent task '${title}' — Reason: ${reason}`,
                  ],
                },
              });
              initialHistory = [
                `Switched from '${prevTask.title}' (worked ${prevWorked}, ${prevRemaining} remaining) → Urgent task '${title}' on ${floor} — Reason: ${reason} • Previous budget ($${spentUsd.toLocaleString()}/$${budgetUsd.toLocaleString()}) carried over`,
              ];
            }
          }
        }

        await prisma.task.create({
          data: {
            companyId: cid,
            projectId: bldg.projectId,
            buildingId: bldg.id,
            floor,
            workType: String(p.workType ?? "OTHER"),
            title,
            crewName: String(p.crewName ?? "General Crew"),
            assignedEmployeeId: String(p.assignedEmployeeId ?? ""),
            assignedEmployeeName: String(p.assignedEmployeeName ?? "Unassigned"),
            status: String(p.status ?? "IN_PROGRESS"),
            targetHours,
            workedHours: 0,
            budgetUsd,
            spentUsd,
            dueDate: String(p.dueDate ?? "2026-12-20"),
            floorHistory: initialHistory,
          },
        });
        break;
      }

      case "deleteTask": {
        if (!isManagerOrAdmin) {
          return NextResponse.json({ code: "FORBIDDEN" }, { status: 403 });
        }
        await prisma.task.deleteMany({
          where: { id: String(p.taskId ?? ""), companyId: cid },
        });
        break;
      }

      case "cycleTaskStatus": {
        const task = await prisma.task.findFirst({
          where: { id: String(p.id ?? ""), companyId: cid },
        });
        if (task) {
          const order = ["OPEN", "IN_PROGRESS", "VERIFY", "DONE"];
          const next = order[(order.indexOf(task.status) + 1) % order.length]!;
          await prisma.task.update({
            where: { id: task.id },
            data: { status: next },
          });
        }
        break;
      }

      case "moveTaskFloor": {
        const task = await prisma.task.findFirst({
          where: { id: String(p.id ?? ""), companyId: cid },
        });
        if (task) {
          const bldg = await prisma.building.findFirst({
            where: { id: task.buildingId, project: { companyId: cid } },
          });
          const rawNextFloor = String(p.nextFloor ?? task.floor);
          const floorNum = parseFloorNumber(rawNextFloor);
          if (bldg && (!floorNum || floorNum > bldg.floors)) {
            return NextResponse.json(
              {
                code: "INVALID_FLOOR",
                message: `Floor must be between Floor 1 and Floor ${bldg.floors}.`,
              },
              { status: 400 },
            );
          }
          const nextFloor = floorNum ? `Floor ${floorNum}` : rawNextFloor;
          const reason = String(p.reason ?? "Urgent floor reassignment");
          const note = `Moved ${task.floor} → ${nextFloor} (${reason} — budget $${task.spentUsd.toLocaleString()}/$${task.budgetUsd.toLocaleString()} continued)`;
          await prisma.task.update({
            where: { id: task.id },
            data: {
              floor: nextFloor,
              floorHistory: [...task.floorHistory, note],
            },
          });
        }
        break;
      }

      case "toggleEmployeeClock": {
        const emp = await prisma.employee.findFirst({
          where: { id: String(p.employeeId ?? ""), companyId: cid },
        });
        if (emp) {
          const clockState = String(p.clockState ?? "CLOCKED_IN");
          const activeTask = await prisma.task.findFirst({
            where: {
              companyId: cid,
              assignedEmployeeId: emp.id,
              status: { not: "DONE" },
            },
            orderBy: { createdAt: "desc" },
          });
          if (clockState === "CLOCKED_IN" && !activeTask) {
            return NextResponse.json(
              {
                code: "NO_ACTIVE_TASK",
                message: "Assign an active task before clocking in this employee.",
              },
              { status: 400 },
            );
          }

          const checkFloorBudget = async (buildingId: string, floor: string) => {
            const floorTasks = await prisma.task.findMany({
              where: { companyId: cid, buildingId, floor },
              select: { id: true, budgetUsd: true, spentUsd: true },
            });
            const budgetSum = floorTasks.reduce((s, t) => s + t.budgetUsd, 0);
            const spentSum = floorTasks.reduce((s, t) => s + t.spentUsd, 0);
            return {
              budgetSum,
              spentSum,
              exhausted: floorTasks.length > 0 && budgetSum > 0 && spentSum >= budgetSum,
            };
          };

          if (clockState === "CLOCKED_IN" && activeTask) {
            if (activeTask.targetHours > 0 && activeTask.workedHours >= activeTask.targetHours) {
              return NextResponse.json(
                {
                  code: "ASSIGNED_HOURS_COMPLETED",
                  message: `Clock-In blocked: Assigned working hours for '${activeTask.title}' are complete. Assign a new task or get Admin / Project Manager approval for extra time.`,
                },
                { status: 403 },
              );
            }
            const fb = await checkFloorBudget(activeTask.buildingId, activeTask.floor);
            if (fb.exhausted) {
              return NextResponse.json(
                {
                  code: "FLOOR_BUDGET_EXHAUSTED",
                  message: `Clock-In blocked: budget for ${activeTask.floor} is exhausted ($${fb.spentSum.toLocaleString()} / $${fb.budgetSum.toLocaleString()}). Admin approval is required.`,
                },
                { status: 403 },
              );
            }
          }
          const prevState = emp.clockState;
          const nowTime = new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          });
          const today = new Date().toISOString().slice(0, 10);
          await prisma.employee.update({
            where: { id: emp.id },
            data: { clockState, lastClockAt: nowTime },
          });
          const activeLog = await prisma.timeLog.findFirst({
            where: { employeeId: emp.id, companyId: cid, status: "ACTIVE" },
            orderBy: { createdAt: "desc" },
          });
          const targetShiftHours =
            activeTask && activeTask.targetHours > 0 ? activeTask.targetHours : 8;

          const syncTaskAndProjectSpend = async (addedHours: number) => {
            if (!activeTask || addedHours <= 0) return;
            const addedSpend = Math.round(addedHours * emp.hourlyRateUsd);
            await prisma.task.update({
              where: { id: activeTask.id },
              data: {
                workedHours:
                  Math.round((activeTask.workedHours + addedHours) * 100) / 100,
                spentUsd: activeTask.spentUsd + addedSpend,
              },
            });
            if (addedSpend > 0) {
              await prisma.project.updateMany({
                where: { id: activeTask.projectId, companyId: cid },
                data: { spentUsd: { increment: addedSpend } },
              });
            }
            // Auto Clock-Out any remaining clocked-in workers on this floor if floor budget is now exhausted
            const fbAfter = await checkFloorBudget(activeTask.buildingId, activeTask.floor);
            if (fbAfter.exhausted) {
              const floorTasksNow = await prisma.task.findMany({
                where: {
                  companyId: cid,
                  buildingId: activeTask.buildingId,
                  floor: activeTask.floor,
                  status: { not: "DONE" },
                },
                select: { assignedEmployeeId: true },
              });
              const floorEmpIds = Array.from(
                new Set(floorTasksNow.map((t) => t.assignedEmployeeId).filter(Boolean)),
              );
              if (floorEmpIds.length > 0) {
                await prisma.employee.updateMany({
                  where: {
                    id: { in: floorEmpIds },
                    companyId: cid,
                    clockState: { not: "CLOCKED_OUT" },
                  },
                  data: { clockState: "CLOCKED_OUT", lastClockAt: nowTime },
                });
                await prisma.timeLog.updateMany({
                  where: {
                    employeeId: { in: floorEmpIds },
                    companyId: cid,
                    status: "ACTIVE",
                  },
                  data: { clockOut: nowTime, status: "PARTIAL" },
                });
              }
            }
          };

          if (clockState === "ON_BREAK" && prevState === "CLOCKED_IN" && activeLog) {
            // Bank worked time up to break start, then mark break start timestamp
            const elapsedMs = Math.max(0, Date.now() - activeLog.createdAt.getTime());
            const sessionHours = Math.round((elapsedMs / 3_600_000) * 100) / 100;
            const bankedWorked =
              Math.round((activeLog.workedHours + sessionHours) * 100) / 100;
            await prisma.timeLog.update({
              where: { id: activeLog.id },
              data: {
                workedHours: bankedWorked,
                createdAt: new Date(),
              },
            });
            await syncTaskAndProjectSpend(sessionHours);
          } else if (clockState === "CLOCKED_IN" && prevState === "ON_BREAK" && activeLog) {
            // End break: add break minutes ONLY to breakMinutes (never to workedHours)
            const breakMs = Math.max(0, Date.now() - activeLog.createdAt.getTime());
            const addedBreakMins = Math.max(0, Math.round(breakMs / 60_000));
            await prisma.timeLog.update({
              where: { id: activeLog.id },
              data: {
                breakMinutes: activeLog.breakMinutes + addedBreakMins,
                createdAt: new Date(),
              },
            });
          } else if (clockState === "CLOCKED_IN" && !activeLog) {
            const partialLog = await prisma.timeLog.findFirst({
              where: { employeeId: emp.id, companyId: cid, status: "PARTIAL" },
              orderBy: { createdAt: "desc" },
            });
            if (partialLog) {
              await prisma.timeLog.update({
                where: { id: partialLog.id },
                data: {
                  status: "ACTIVE",
                  clockOut: null,
                  date: today,
                  createdAt: new Date(),
                },
              });
            } else {
              await prisma.timeLog.create({
                data: {
                  companyId: cid,
                  employeeId: emp.id,
                  employeeName: emp.name,
                  employeeNumber: emp.number,
                  projectId: activeTask?.projectId ?? emp.projectId,
                  date: today,
                  clockIn: nowTime,
                  clockOut: null,
                  breakMinutes: 0,
                  workedHours: 0,
                  status: "ACTIVE",
                },
              });
            }
          } else if (clockState === "CLOCKED_OUT" && activeLog) {
            const elapsedMs = Math.max(0, Date.now() - activeLog.createdAt.getTime());
            if (prevState === "ON_BREAK") {
              // Clocking out from break: add elapsed break minutes, do NOT add to workedHours
              const addedBreakMins = Math.max(0, Math.round(elapsedMs / 60_000));
              const totalWorkedHours = activeLog.workedHours;
              const nextStatus =
                totalWorkedHours >= targetShiftHours ? "COMPLETED" : "PARTIAL";
              await prisma.timeLog.update({
                where: { id: activeLog.id },
                data: {
                  clockOut: nowTime,
                  breakMinutes: activeLog.breakMinutes + addedBreakMins,
                  status: nextStatus,
                },
              });
            } else {
              const sessionHours = Math.round((elapsedMs / 3_600_000) * 100) / 100;
              const totalWorkedHours =
                Math.round((activeLog.workedHours + sessionHours) * 100) / 100;
              const nextStatus =
                totalWorkedHours >= targetShiftHours ? "COMPLETED" : "PARTIAL";
              await prisma.timeLog.update({
                where: { id: activeLog.id },
                data: {
                  clockOut: nowTime,
                  workedHours: totalWorkedHours,
                  status: nextStatus,
                },
              });
              await syncTaskAndProjectSpend(sessionHours);
            }
          }
        }
        break;
      }

      case "approveFloorBudget": {
        if (!isAdmin) {
          return NextResponse.json({ code: "FORBIDDEN" }, { status: 403 });
        }
        const taskId = String(p.taskId ?? "");
        const extraBudgetUsd = Math.max(100, Number(p.extraBudgetUsd ?? 1000));
        const task = await prisma.task.findFirst({
          where: { id: taskId, companyId: cid },
        });
        if (task) {
          const nextBudget = task.budgetUsd + extraBudgetUsd;
          await prisma.task.update({
            where: { id: task.id },
            data: {
              budgetUsd: nextBudget,
              floorHistory: [
                ...task.floorHistory,
                `Admin approved +$${extraBudgetUsd.toLocaleString()} extra budget (New budget: $${nextBudget.toLocaleString()}) — Clock-In unlocked`,
              ],
            },
          });
          await prisma.project.updateMany({
            where: { id: task.projectId, companyId: cid },
            data: { budgetUsd: { increment: extraBudgetUsd } },
          });
        }
        break;
      }

      case "approveTaskExtraHours": {
        if (!isManagerOrAdmin) {
          return NextResponse.json({ code: "FORBIDDEN" }, { status: 403 });
        }
        const taskId = String(p.taskId ?? "");
        const extraHours = Math.max(0.05, Number(p.extraHours ?? 1));
        const task = await prisma.task.findFirst({
          where: { id: taskId, companyId: cid },
        });
        if (task) {
          const nextTarget = Math.round((task.targetHours + extraHours) * 100) / 100;
          await prisma.task.update({
            where: { id: task.id },
            data: {
              targetHours: nextTarget,
              floorHistory: [
                ...task.floorHistory,
                `${role === "ADMIN" ? "Admin" : "Project Manager"} approved +${formatHoursShort(extraHours)} extra working time (New target: ${formatHoursShort(nextTarget)}) — Clock-In unlocked`,
              ],
            },
          });
        }
        break;
      }

      case "addEmployee": {
        if (!isManagerOrAdmin) {
          return NextResponse.json({ code: "FORBIDDEN" }, { status: 403 });
        }
        await prisma.employee.create({
          data: {
            companyId: cid,
            number: String(p.number ?? `SP-${Date.now().toString().slice(-3)}`),
            name: String(p.name ?? ""),
            role: String(p.role ?? "Worker"),
            crew: String(p.crew ?? "General"),
            projectId: String(p.projectId ?? ""),
            status: "ACTIVE",
            clockState: "CLOCKED_OUT",
            hourlyRateUsd: Number(p.hourlyRateUsd ?? 40),
            lastClockAt: "Not clocked in yet",
          },
        });
        break;
      }

      case "deleteEmployee": {
        if (!isManagerOrAdmin) {
          return NextResponse.json({ code: "FORBIDDEN" }, { status: 403 });
        }
        const empId = String(p.employeeId ?? "");
        if (empId) {
          await prisma.timeLog.deleteMany({ where: { employeeId: empId, companyId: cid } });
          await prisma.leaveRequest.deleteMany({ where: { employeeId: empId, companyId: cid } });
          await prisma.certification.deleteMany({ where: { employeeId: empId, companyId: cid } });
          await prisma.employee.deleteMany({ where: { id: empId, companyId: cid } });
        }
        break;
      }

      case "transferEmployeeProject": {
        if (!isManagerOrAdmin) {
          return NextResponse.json({ code: "FORBIDDEN" }, { status: 403 });
        }
        const empId = String(p.employeeId ?? "");
        const targetProjectId = String(p.projectId ?? "");
        const targetProject = await prisma.project.findFirst({
          where: { id: targetProjectId, companyId: cid },
          select: { id: true },
        });
        if (empId && targetProject) {
          await prisma.employee.updateMany({
            where: { id: empId, companyId: cid },
            data: { projectId: targetProject.id },
          });
        }
        break;
      }

      case "decideLeave": {
        if (!isManagerOrAdmin) {
          return NextResponse.json({ code: "FORBIDDEN" }, { status: 403 });
        }
        await prisma.leaveRequest.updateMany({
          where: { id: String(p.id ?? ""), companyId: cid },
          data: {
            status: String(p.status ?? "APPROVED"),
            reviewerNote: String(p.note ?? ""),
          },
        });
        break;
      }

      case "decideCertification": {
        if (!isManagerOrAdmin) {
          return NextResponse.json({ code: "FORBIDDEN" }, { status: 403 });
        }
        await prisma.certification.updateMany({
          where: { id: String(p.id ?? ""), companyId: cid },
          data: { status: String(p.status ?? "APPROVED") },
        });
        break;
      }

      case "addCertification": {
        if (!isManagerOrAdmin) {
          return NextResponse.json({ code: "FORBIDDEN" }, { status: 403 });
        }
        await prisma.certification.create({
          data: {
            companyId: cid,
            employeeId: String(p.employeeId ?? ""),
            employeeName: String(p.employeeName ?? ""),
            typeName: String(p.typeName ?? ""),
            certNumber: String(p.certNumber ?? "PENDING"),
            expiryDate: p.expiryDate ? String(p.expiryDate) : null,
            status: "PENDING",
          },
        });
        break;
      }

      case "updateInspectionStatus": {
        if (!isManagerOrAdmin) {
          return NextResponse.json({ code: "FORBIDDEN" }, { status: 403 });
        }
        await prisma.inspection.updateMany({
          where: { id: String(p.id ?? ""), companyId: cid },
          data: {
            status: String(p.status ?? "PASSED"),
            outcomeNote: p.note ? String(p.note) : null,
          },
        });
        break;
      }

      case "addPermit": {
        if (!isManagerOrAdmin) {
          return NextResponse.json({ code: "FORBIDDEN" }, { status: 403 });
        }
        await prisma.permit.create({
          data: {
            companyId: cid,
            projectId: String(p.projectId ?? ""),
            number: String(p.number ?? ""),
            type: String(p.type ?? ""),
            authority: String(p.authority ?? ""),
            expiryDate: String(p.expiryDate ?? "2027-06-30"),
            status: "ACTIVE",
          },
        });
        break;
      }

      case "addDailyLog": {
        await prisma.dailyLog.create({
          data: {
            companyId: cid,
            projectId: String(p.projectId ?? ""),
            date: String(p.date ?? new Date().toISOString().slice(0, 10)),
            weather: String(p.weather ?? "Clear"),
            headcount: Number(p.headcount ?? 0),
            summary: String(p.summary ?? ""),
            author: String(p.author ?? "Site Supervisor"),
          },
        });
        break;
      }

      case "addIncident": {
        await prisma.incident.create({
          data: {
            companyId: cid,
            projectId: String(p.projectId ?? ""),
            title: String(p.title ?? ""),
            category: String(p.category ?? "SAFETY"),
            severity: String(p.severity ?? "HIGH"),
            status: "OPEN",
            reportedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
            reportedBy: String(p.reportedBy ?? "Site Supervisor"),
          },
        });
        break;
      }

      case "updateIncidentStatus": {
        await prisma.incident.updateMany({
          where: { id: String(p.id ?? ""), companyId: cid },
          data: { status: String(p.status ?? "RESOLVED") },
        });
        break;
      }

      case "addTodo": {
        await prisma.todoItem.create({
          data: {
            companyId: cid,
            projectId: String(p.projectId ?? ""),
            title: String(p.title ?? ""),
            assignee: String(p.assignee ?? "Site Team"),
            priority: String(p.priority ?? "MEDIUM"),
            dueDate: String(p.dueDate ?? new Date().toISOString().slice(0, 10)),
            completed: false,
          },
        });
        break;
      }

      case "toggleTodo": {
        const current = await prisma.todoItem.findFirst({
          where: { id: String(p.id ?? ""), companyId: cid },
        });
        if (current) {
          await prisma.todoItem.update({
            where: { id: current.id },
            data: { completed: !current.completed },
          });
        }
        break;
      }

      case "deleteTodo": {
        await prisma.todoItem.deleteMany({
          where: { id: String(p.id ?? ""), companyId: cid },
        });
        break;
      }

      case "addScheduleEvent": {
        await prisma.scheduleEvent.create({
          data: {
            companyId: cid,
            projectId: String(p.projectId ?? ""),
            title: String(p.title ?? ""),
            crewName: String(p.crewName ?? "Crew A"),
            date: String(p.date ?? new Date().toISOString().slice(0, 10)),
            startTime: String(p.startTime ?? "07:00"),
            endTime: String(p.endTime ?? "16:00"),
            type: String(p.type ?? "SHIFT"),
            notes: String(p.notes ?? ""),
          },
        });
        break;
      }

      case "deleteScheduleEvent": {
        await prisma.scheduleEvent.deleteMany({
          where: { id: String(p.id ?? ""), companyId: cid },
        });
        break;
      }

      case "addDocument": {
        await prisma.siteDocument.create({
          data: {
            companyId: cid,
            projectId: String(p.projectId ?? ""),
            title: String(p.title ?? ""),
            category: String(p.category ?? "BLUEPRINT"),
            version: String(p.version ?? "v1.0"),
            uploadedBy: String(p.uploadedBy ?? "Admin"),
            uploadedAt: new Date().toISOString().slice(0, 10),
            fileUrl: String(p.fileUrl ?? ""),
            notes: String(p.notes ?? ""),
          },
        });
        break;
      }

      case "deleteDocument": {
        await prisma.siteDocument.deleteMany({
          where: { id: String(p.id ?? ""), companyId: cid },
        });
        break;
      }

      case "addChecklistTemplate": {
        const items = Array.isArray(p.items)
          ? p.items.map((x) => String(x)).filter(Boolean)
          : [];
        await prisma.checklistTemplate.create({
          data: {
            companyId: cid,
            title: String(p.title ?? ""),
            category: String(p.category ?? "SAFETY"),
            items,
          },
        });
        break;
      }

      case "submitForm": {
        await prisma.formSubmission.create({
          data: {
            companyId: cid,
            projectId: String(p.projectId ?? ""),
            templateId: String(p.templateId ?? ""),
            templateTitle: String(p.templateTitle ?? "Checklist"),
            submittedBy: String(p.submittedBy ?? "Site Supervisor"),
            submittedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
            status: String(p.status ?? "PASSED"),
            checkedCount: Number(p.checkedCount ?? 0),
            totalCount: Number(p.totalCount ?? 0),
            notes: String(p.notes ?? ""),
          },
        });
        break;
      }

      case "updateEmployeeRate": {
        if (!isAdmin) {
          return NextResponse.json({ code: "FORBIDDEN" }, { status: 403 });
        }
        const empId = String(p.employeeId ?? "");
        const hourlyRateUsd = Math.max(1, Number(p.hourlyRateUsd ?? 40));
        if (empId) {
          await prisma.employee.updateMany({
            where: { id: empId, companyId: cid },
            data: { hourlyRateUsd },
          });
        }
        break;
      }

      case "createPayrollRun": {
        if (!isAdmin) {
          return NextResponse.json({ code: "FORBIDDEN" }, { status: 403 });
        }
        const periodStart = String(p.periodStart ?? new Date().toISOString().slice(0, 10));
        const periodEnd = String(p.periodEnd ?? new Date().toISOString().slice(0, 10));
        const rawEntries = Array.isArray(p.entries)
          ? (p.entries as Record<string, unknown>[])
          : [];
        const prepared = rawEntries.map((e) => {
          const hourlyRateUsd = Math.max(1, Number(e.hourlyRateUsd ?? 40));
          const regularHours = Math.max(0, Number(e.regularHours ?? 0));
          const overtimeHours = Math.max(0, Number(e.overtimeHours ?? 0));
          const paidLeaveHours = Math.max(0, Number(e.paidLeaveHours ?? 0));
          const bonusUsd = Math.max(0, Number(e.bonusUsd ?? 0));
          const deductionsUsd = Math.max(0, Number(e.deductionsUsd ?? 0));
          const grossPayUsd =
            Math.round(
              ((regularHours + paidLeaveHours) * hourlyRateUsd +
                overtimeHours * hourlyRateUsd * 1.5 +
                bonusUsd) *
                100,
            ) / 100;
          const netPayUsd = Math.max(0, Math.round((grossPayUsd - deductionsUsd) * 100) / 100);
          return {
            employeeId: String(e.employeeId ?? ""),
            employeeName: String(e.employeeName ?? ""),
            employeeNumber: String(e.employeeNumber ?? ""),
            hourlyRateUsd,
            regularHours,
            overtimeHours,
            paidLeaveHours,
            bonusUsd,
            deductionsUsd,
            grossPayUsd,
            netPayUsd,
          };
        });
        const totalHours =
          Math.round(
            prepared.reduce(
              (s, x) => s + x.regularHours + x.overtimeHours + x.paidLeaveHours,
              0,
            ) * 100,
          ) / 100;
        const totalGrossUsd =
          Math.round(prepared.reduce((s, x) => s + x.grossPayUsd, 0) * 100) / 100;
        const totalNetUsd =
          Math.round(prepared.reduce((s, x) => s + x.netPayUsd, 0) * 100) / 100;

        await prisma.payrollRun.create({
          data: {
            companyId: cid,
            periodStart,
            periodEnd,
            status: "DRAFT",
            totalHours,
            totalGrossUsd,
            totalNetUsd,
            entries: { create: prepared },
          },
        });
        break;
      }

      case "updatePayrollRunStatus": {
        if (!isAdmin) {
          return NextResponse.json({ code: "FORBIDDEN" }, { status: 403 });
        }
        const runId = String(p.id ?? "");
        const nextStatus = String(p.status ?? "APPROVED");
        const paidAt =
          nextStatus === "PAID" ? new Date().toISOString().slice(0, 10) : undefined;
        await prisma.payrollRun.updateMany({
          where: { id: runId, companyId: cid },
          data: { status: nextStatus, ...(paidAt ? { paidAt } : {}) },
        });
        break;
      }

      case "deletePayrollRun": {
        if (!isAdmin) {
          return NextResponse.json({ code: "FORBIDDEN" }, { status: 403 });
        }
        await prisma.payrollRun.deleteMany({
          where: { id: String(p.id ?? ""), companyId: cid, status: "DRAFT" },
        });
        break;
      }

      case "addProjectExpense": {
        if (!isManagerOrAdmin) {
          return NextResponse.json({ code: "FORBIDDEN" }, { status: 403 });
        }
        const projId = String(p.projectId ?? "");
        const proj = await prisma.project.findFirst({
          where: { id: projId, companyId: cid },
          select: { id: true },
        });
        if (!proj) {
          return NextResponse.json(
            { code: "INVALID_PROJECT", message: "Select a valid project first." },
            { status: 400 },
          );
        }
        await prisma.projectExpense.create({
          data: {
            companyId: cid,
            projectId: proj.id,
            category: String(p.category ?? "MATERIAL"),
            description: String(p.description ?? ""),
            amountUsd: Math.max(0, Number(p.amountUsd ?? 0)),
            date: String(p.date ?? new Date().toISOString().slice(0, 10)),
          },
        });
        break;
      }

      case "deleteProjectExpense": {
        if (!isManagerOrAdmin) {
          return NextResponse.json({ code: "FORBIDDEN" }, { status: 403 });
        }
        await prisma.projectExpense.deleteMany({
          where: { id: String(p.id ?? ""), companyId: cid },
        });
        break;
      }

      default:
        return NextResponse.json(
          { code: "UNKNOWN_ACTION", message: "Unsupported action." },
          { status: 400 },
        );
    }

    const updated = await loadCompanyWorkspace(cid);
    return NextResponse.json(updated);
  } catch (error) {
    console.error("workspace_mutate_error", error);
    return NextResponse.json(
      { code: "INTERNAL_ERROR", message: "Database update failed." },
      { status: 500 },
    );
  }
}
