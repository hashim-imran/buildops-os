import { PrismaClient, UserRole } from "@prisma/client";
import { hashPassword } from "../lib/security";

const prisma = new PrismaClient();

async function main() {
  let company = await prisma.company.findFirst({
    where: { name: "BuildOps OS" },
  });
  if (!company) {
    company = await prisma.company.create({
      data: {
        name: "BuildOps OS",
        timezone: "America/Toronto",
        currency: "USD",
      },
    });
  }

  const accounts: {
    email: string;
    name: string;
    password: string;
    role: UserRole;
  }[] = [
    {
      email: "admin@buildops.example",
      name: "Admin User",
      password: process.env.SEED_ADMIN_PASSWORD ?? "",
      role: UserRole.ADMIN,
    },
    {
      email: "manager@buildops.example",
      name: "Project Manager",
      password: process.env.SEED_MANAGER_PASSWORD ?? "",
      role: UserRole.MANAGER,
    },
    {
      email: "operator@buildops.example",
      name: "Field Operator",
      password: process.env.SEED_OPERATOR_PASSWORD ?? "",
      role: UserRole.OPERATOR,
    },
  ];

  for (const acc of accounts) {
    if (!acc.password) {
      throw new Error(`Missing password env var for ${acc.email} (set SEED_ADMIN_PASSWORD, SEED_MANAGER_PASSWORD, SEED_OPERATOR_PASSWORD).`);
    }
    await prisma.user.upsert({
      where: { email: acc.email },
      update: { name: acc.name, role: acc.role, active: true },
      create: {
        companyId: company.id,
        email: acc.email,
        name: acc.name,
        passwordHash: hashPassword(acc.password),
        role: acc.role,
        active: true,
      },
    });
  }

  // Only seed initial operational records if the company has zero projects (never overwrites real user data!)
  const existingProjects = await prisma.project.count({
    where: { companyId: company.id },
  });

  if (existingProjects === 0) {
    const p1 = await prisma.project.create({
      data: {
        companyId: company.id,
        code: "NGT-204",
        name: "Northgate Commercial Tower",
        location: "Toronto, ON",
        status: "ACTIVE",
        budgetUsd: 420000,
        spentUsd: 268400,
        buildings: {
          create: [
            { name: "Tower A — Core", address: "120 Northgate Ave", floors: 18 },
            { name: "Podium Annex B", address: "124 Northgate Ave", floors: 4 },
          ],
        },
      },
      include: { buildings: true },
    });

    const p2 = await prisma.project.create({
      data: {
        companyId: company.id,
        code: "RLH-309",
        name: "Riverside Logistics Hub",
        location: "Mississauga, ON",
        status: "ACTIVE",
        budgetUsd: 295000,
        spentUsd: 141200,
        buildings: {
          create: [
            { name: "Warehouse Bay 1", address: "45 Riverside Rd", floors: 2 },
          ],
        },
      },
      include: { buildings: true },
    });

    const b1a = p1.buildings[0]!;
    const b1b = p1.buildings[1]!;
    const b2a = p2.buildings[0]!;

    const emp1 = await prisma.employee.create({
      data: {
        companyId: company.id,
        number: "SP-101",
        name: "Marcus Reid",
        role: "Lead Carpenter",
        crew: "Alpha Framing Crew",
        projectId: p1.id,
        status: "ACTIVE",
        clockState: "CLOCKED_IN",
        hourlyRateUsd: 42,
        lastClockAt: "07:02 AM",
      },
    });
    const emp2 = await prisma.employee.create({
      data: {
        companyId: company.id,
        number: "SP-102",
        name: "Priya Nair",
        role: "Site Electrician",
        crew: "Volt Electrical",
        projectId: p1.id,
        status: "ACTIVE",
        clockState: "ON_BREAK",
        hourlyRateUsd: 48,
        lastClockAt: "10:15 AM",
      },
    });
    const emp3 = await prisma.employee.create({
      data: {
        companyId: company.id,
        number: "SP-103",
        name: "Devon Brooks",
        role: "Concrete Finisher",
        crew: "Concrete Team West",
        projectId: p2.id,
        status: "ACTIVE",
        clockState: "CLOCKED_OUT",
        hourlyRateUsd: 39,
        lastClockAt: "Yesterday 5:10 PM",
      },
    });
    const emp4 = await prisma.employee.create({
      data: {
        companyId: company.id,
        number: "SP-104",
        name: "Elena Gomez",
        role: "Safety Coordinator",
        crew: "Site Cleanup Crew",
        projectId: p1.id,
        status: "ACTIVE",
        clockState: "CLOCKED_IN",
        hourlyRateUsd: 46,
        lastClockAt: "06:55 AM",
      },
    });

    await prisma.task.createMany({
      data: [
        {
          companyId: company.id,
          projectId: p1.id,
          buildingId: b1a.id,
          floor: "Floor 12",
          workType: "FRAMING",
          title: "Level 12 Structural Framing",
          crewName: "Alpha Framing Crew",
          assignedEmployeeId: emp1.id,
          assignedEmployeeName: emp1.name,
          status: "IN_PROGRESS",
          targetHours: 160,
          workedHours: 118,
          budgetUsd: 14500,
          spentUsd: 9840,
          dueDate: "2026-12-10",
          floorHistory: ["Started on Floor 12 ($14,500 budget)"],
        },
        {
          companyId: company.id,
          projectId: p1.id,
          buildingId: b1b.id,
          floor: "Floor 2",
          workType: "CLEANUP",
          title: "Podium Site Cleanup & Debris Clear",
          crewName: "Site Cleanup Crew",
          assignedEmployeeId: emp4.id,
          assignedEmployeeName: emp4.name,
          status: "IN_PROGRESS",
          targetHours: 60,
          workedHours: 34,
          budgetUsd: 4800,
          spentUsd: 2720,
          dueDate: "2026-12-06",
          floorHistory: ["Started on Floor 2 ($4,800 budget)"],
        },
        {
          companyId: company.id,
          projectId: p1.id,
          buildingId: b1b.id,
          floor: "Floor 3",
          workType: "LABELING",
          title: "MEP Conduit & Panel Labeling",
          crewName: "Volt Electrical",
          assignedEmployeeId: emp2.id,
          assignedEmployeeName: emp2.name,
          status: "VERIFY",
          targetHours: 90,
          workedHours: 86,
          budgetUsd: 8200,
          spentUsd: 7820,
          dueDate: "2026-12-06",
          floorHistory: ["Started on Floor 3 ($8,200 budget)"],
        },
        {
          companyId: company.id,
          projectId: p2.id,
          buildingId: b2a.id,
          floor: "Ground Floor",
          workType: "CONCRETE",
          title: "Loading Dock Slab Pour",
          crewName: "Concrete Team West",
          assignedEmployeeId: emp3.id,
          assignedEmployeeName: emp3.name,
          status: "OPEN",
          targetHours: 120,
          workedHours: 24,
          budgetUsd: 11000,
          spentUsd: 2180,
          dueDate: "2026-12-14",
          floorHistory: ["Started on Ground Floor ($11,000 budget)"],
        },
      ],
    });

    await prisma.timeLog.createMany({
      data: [
        {
          companyId: company.id,
          employeeId: emp1.id,
          employeeName: emp1.name,
          employeeNumber: emp1.number,
          projectId: p1.id,
          date: "2026-12-04",
          clockIn: "07:02 AM",
          clockOut: null,
          breakMinutes: 30,
          workedHours: 6.5,
          status: "ACTIVE",
        },
        {
          companyId: company.id,
          employeeId: emp1.id,
          employeeName: emp1.name,
          employeeNumber: emp1.number,
          projectId: p1.id,
          date: "2026-12-03",
          clockIn: "07:00 AM",
          clockOut: "04:30 PM",
          breakMinutes: 30,
          workedHours: 9.0,
          status: "COMPLETED",
        },
        {
          companyId: company.id,
          employeeId: emp2.id,
          employeeName: emp2.name,
          employeeNumber: emp2.number,
          projectId: p1.id,
          date: "2026-12-04",
          clockIn: "07:15 AM",
          clockOut: null,
          breakMinutes: 45,
          workedHours: 5.75,
          status: "ACTIVE",
        },
        {
          companyId: company.id,
          employeeId: emp3.id,
          employeeName: emp3.name,
          employeeNumber: emp3.number,
          projectId: p2.id,
          date: "2026-12-03",
          clockIn: "08:00 AM",
          clockOut: "05:10 PM",
          breakMinutes: 30,
          workedHours: 8.67,
          status: "COMPLETED",
        },
      ],
    });

    await prisma.leaveRequest.createMany({
      data: [
        {
          companyId: company.id,
          employeeId: emp1.id,
          employeeName: emp1.name,
          employeeNumber: emp1.number,
          type: "VACATION",
          payLabel: "PAID",
          startDate: "2026-12-18",
          endDate: "2026-12-20",
          reason: "Family travel out of province",
          status: "PENDING",
        },
        {
          companyId: company.id,
          employeeId: emp2.id,
          employeeName: emp2.name,
          employeeNumber: emp2.number,
          type: "SICK",
          payLabel: "UNPAID",
          startDate: "2026-12-09",
          endDate: "2026-12-09",
          reason: "Dental appointment",
          status: "PENDING",
        },
      ],
    });

    await prisma.certification.createMany({
      data: [
        {
          companyId: company.id,
          employeeId: emp1.id,
          employeeName: emp1.name,
          typeName: "Working at Heights",
          certNumber: "WAH-88412",
          expiryDate: "2026-12-20",
          status: "APPROVED",
        },
        {
          companyId: company.id,
          employeeId: emp4.id,
          employeeName: emp4.name,
          typeName: "First Aid & CPR Level C",
          certNumber: "FAC-55190",
          expiryDate: "2027-08-01",
          status: "PENDING",
        },
      ],
    });

    await prisma.permit.createMany({
      data: [
        {
          companyId: company.id,
          projectId: p1.id,
          number: "PRM-2026-881",
          type: "Structural Building Permit",
          authority: "City of Toronto Building Dept",
          expiryDate: "2027-03-31",
          status: "ACTIVE",
        },
        {
          companyId: company.id,
          projectId: p2.id,
          number: "PRM-2026-412",
          type: "Heavy Crane & Hoist Permit",
          authority: "Peel Region Safety Authority",
          expiryDate: "2026-12-15",
          status: "ACTIVE",
        },
      ],
    });

    await prisma.inspection.createMany({
      data: [
        {
          companyId: company.id,
          projectId: p1.id,
          title: "Level 12 Firestop & Framing Sign-off",
          scheduledDate: "2026-12-08",
          inspector: "J. Patel (Municipal)",
          status: "SCHEDULED",
        },
        {
          companyId: company.id,
          projectId: p2.id,
          title: "Foundation Rebar Pre-Pour Check",
          scheduledDate: "2026-12-02",
          inspector: "R. Chen (Structural)",
          status: "PASSED",
          outcomeNote: "Rebar spacing and clearance verified.",
        },
      ],
    });

    await prisma.dailyLog.createMany({
      data: [
        {
          companyId: company.id,
          projectId: p1.id,
          date: "2026-12-04",
          weather: "Clear, 4°C",
          headcount: 18,
          summary: "Completed Level 12 north framing; material delivery unloaded at 08:30.",
          author: "Marcus Reid",
        },
      ],
    });

    await prisma.incident.createMany({
      data: [
        {
          companyId: company.id,
          projectId: p1.id,
          title: "Temporary guardrail loose on stair landing L10",
          category: "SAFETY",
          severity: "HIGH",
          status: "OPEN",
          reportedAt: "2026-12-04 09:40",
          reportedBy: "Elena Gomez",
        },
      ],
    });

    console.log("Seeded initial operational data for BuildOps OS.");
  } else {
    console.log("Existing projects found — skipped operational seed to preserve real data.");
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
