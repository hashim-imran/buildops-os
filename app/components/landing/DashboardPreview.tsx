"use client";

import { motion } from "motion/react";
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  BarChart3,
  Settings,
  Building2,
  Search,
  Bell,
  ChevronDown,
  TrendingUp,
  ArrowUpRight,
  MoreHorizontal,
  CheckCircle2,
} from "lucide-react";

const menuItems = [
  { icon: LayoutDashboard, label: "Overview", active: true },
  { icon: Users, label: "Employees" },
  { icon: CalendarDays, label: "Attendance" },
  { icon: Building2, label: "Departments" },
  { icon: BarChart3, label: "Analytics" },
  { icon: Settings, label: "Settings" },
];

const stats = [
  {
    title: "Total Employees",
    value: "248",
    change: "+12.5%",
    icon: Users,
  },
  {
    title: "Present Today",
    value: "216",
    change: "87.1%",
    icon: CheckCircle2,
  },
  {
    title: "On Leave",
    value: "12",
    change: "Today",
    icon: CalendarDays,
  },
  {
    title: "Departments",
    value: "08",
    change: "Active",
    icon: Building2,
  },
];

const employees = [
  {
    name: "Sarah Johnson",
    role: "Product Designer",
    department: "Design",
    initials: "SJ",
    color: "bg-orange-100 text-orange-700",
  },
  {
    name: "Michael Chen",
    role: "Software Engineer",
    department: "Engineering",
    initials: "MC",
    color: "bg-amber-100 text-amber-700",
  },
  {
    name: "Emily Wilson",
    role: "HR Manager",
    department: "Human Resources",
    initials: "EW",
    color: "bg-rose-100 text-rose-700",
  },
  {
    name: "David Miller",
    role: "Marketing Lead",
    department: "Marketing",
    initials: "DM",
    color: "bg-orange-100 text-orange-700",
  },
];

const chartData = [
  { day: "Mon", value: 65 },
  { day: "Tue", value: 80 },
  { day: "Wed", value: 70 },
  { day: "Thu", value: 90 },
  { day: "Fri", value: 75 },
  { day: "Sat", value: 55 },
  { day: "Sun", value: 85 },
];

export default function DashboardPreview() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 80 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.9 }}
      className="relative mx-auto mt-20 max-w-6xl"
    >
      {/* Orange Background Glow */}
      <div className="absolute -inset-8 rounded-full bg-[#FF6B00]/12 blur-3xl" />

      {/* Main Dashboard */}
      <div className="relative overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-[0_40px_120px_rgba(255,107,0,0.12)]">
        {/* Browser Top Bar */}
        <div className="flex h-12 items-center gap-2 border-b border-slate-100 bg-white px-5">
          <div className="h-3 w-3 rounded-full bg-red-400" />
          <div className="h-3 w-3 rounded-full bg-yellow-400" />
          <div className="h-3 w-3 rounded-full bg-green-400" />

          <div className="mx-auto rounded-md bg-orange-50 px-5 py-1 text-[10px] text-orange-600 sm:px-8 sm:text-[11px]">
            BuildOps / Enterprise Dashboard
          </div>
        </div>

        <div className="flex min-h-[650px]">
          {/* Sidebar */}
          <aside className="hidden w-56 shrink-0 border-r border-orange-100 bg-[#fffaf6] p-5 md:block">
            <div className="mb-10 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF6B00] font-bold text-white">
                G
              </div>

              <div className="text-left">
                <h3 className="text-base font-bold text-slate-900">
                  BuildOps
                </h3>
                <p className="text-[10px] text-slate-400">
                  Enterprise Workspace
                </p>
              </div>
            </div>

            <p className="mb-4 text-left text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              Workspace
            </p>

            <div className="space-y-2">
              {menuItems.map((item) => (
                <div
                  key={item.label}
                  className={`flex items-center gap-3 rounded-lg px-3 py-3 text-xs font-medium ${
                    item.active
                      ? "bg-[#FF6B00] text-white shadow-md shadow-orange-500/20"
                      : "text-slate-500 hover:bg-orange-50"
                  }`}
                >
                  <item.icon size={17} />
                  {item.label}
                </div>
              ))}
            </div>

            <div className="mt-16 rounded-xl bg-orange-50 p-4 text-left">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-orange-100 text-[#FF6B00]">
                <TrendingUp size={18} />
              </div>

              <h4 className="text-xs font-bold text-slate-900">
                Smarter Workforce
              </h4>

              <p className="mt-2 text-[11px] leading-5 text-slate-500">
                Manage your entire organization from one place.
              </p>
            </div>
          </aside>

          {/* Main Content */}
          <div className="min-w-0 flex-1 bg-white p-4 text-left sm:p-7">
            {/* Dashboard Header */}
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="mb-1 text-xs text-slate-400">
                  Welcome back, Admin 👋
                </p>

                <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                  Dashboard Overview
                </h2>
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-slate-400 sm:flex">
                  <Search size={15} />
                  <span className="text-xs">Search...</span>
                </div>

                <div className="rounded-lg border border-slate-200 p-2 text-slate-500">
                  <Bell size={17} />
                </div>

                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-700">
                  AD
                </div>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {stats.map((stat) => (
                <div
                  key={stat.title}
                  className="rounded-xl border border-orange-100 bg-white p-4 transition hover:shadow-lg"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div className="rounded-lg bg-orange-50 p-2 text-[#FF6B00]">
                      <stat.icon size={17} />
                    </div>

                    <MoreHorizontal
                      size={15}
                      className="text-slate-400"
                    />
                  </div>

                  <p className="text-[11px] text-slate-500">
                    {stat.title}
                  </p>

                  <h3 className="mt-2 text-2xl font-bold text-slate-900">
                    {stat.value}
                  </h3>

                  <span className="mt-2 inline-block rounded-md bg-orange-50 px-2 py-1 text-[10px] font-medium text-orange-600">
                    {stat.change}
                  </span>
                </div>
              ))}
            </div>

            {/* Charts Section */}
            <div className="mt-6 grid gap-5 lg:grid-cols-5">
              {/* Bar Chart */}
              <div className="min-w-0 rounded-xl border border-orange-100 p-4 sm:p-5 lg:col-span-3">
                <div className="mb-7 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Workforce Activity
                    </h3>

                    <p className="mt-1 text-[11px] text-slate-400">
                      Weekly performance overview
                    </p>
                  </div>

                  <div className="flex items-center gap-1 text-xs text-slate-400">
                    Weekly <ChevronDown size={13} />
                  </div>
                </div>

                <div className="flex h-44 items-end justify-between gap-2 sm:gap-3">
                  {chartData.map((item, index) => (
                    <div
                      key={item.day}
                      className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-3"
                    >
                      <motion.div
                        initial={{ height: 0 }}
                        whileInView={{ height: `${item.value}%` }}
                        viewport={{ once: true }}
                        transition={{
                          duration: 0.8,
                          delay: index * 0.08,
                        }}
                        className={`w-full max-w-10 rounded-t-lg ${
                          index === 3
                            ? "bg-[#FF6B00]"
                            : "bg-orange-100"
                        }`}
                      />

                      <span className="text-[10px] text-slate-400">
                        {item.day}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Attendance */}
              <div className="rounded-xl border border-orange-100 p-5 lg:col-span-2">
                <h3 className="text-sm font-bold text-slate-900">
                  Attendance Overview
                </h3>

                <p className="mt-1 text-[11px] text-slate-400">
                  Today&apos;s attendance
                </p>

                <div className="mx-auto mt-7 flex h-36 w-36 items-center justify-center rounded-full bg-[conic-gradient(#FF6B00_0%_87%,#ffedd5_87%_100%)]">
                  <div className="flex h-27 w-27 flex-col items-center justify-center rounded-full bg-white">
                    <span className="text-3xl font-bold text-slate-900">
                      87%
                    </span>

                    <span className="text-[11px] text-slate-400">
                      Present
                    </span>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-center gap-5 text-[11px]">
                  <span className="flex items-center gap-2 text-slate-500">
                    <span className="h-2 w-2 rounded-full bg-[#FF6B00]" />
                    Present
                  </span>

                  <span className="flex items-center gap-2 text-slate-500">
                    <span className="h-2 w-2 rounded-full bg-orange-100" />
                    Others
                  </span>
                </div>
              </div>
            </div>

            {/* Employee Table */}
            <div className="mt-6 overflow-hidden rounded-xl border border-orange-100">
              <div className="flex items-center justify-between border-b border-orange-100 p-5">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Team Members
                  </h3>

                  <p className="mt-1 text-[11px] text-slate-400">
                    Recently active employees
                  </p>
                </div>

                <span className="flex items-center gap-1 text-xs font-semibold text-[#FF6B00]">
                  View All <ArrowUpRight size={14} />
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {employees.map((employee) => (
                  <div
                    key={employee.name}
                    className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${employee.color}`}
                      >
                        {employee.initials}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-slate-900">
                          {employee.name}
                        </p>

                        <p className="truncate text-[11px] text-slate-400">
                          {employee.role}
                        </p>
                      </div>
                    </div>

                    <span className="hidden text-xs text-slate-500 sm:block">
                      {employee.department}
                    </span>

                    <span className="shrink-0 rounded-full bg-green-50 px-3 py-1 text-[10px] font-medium text-green-600">
                      Active
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Card */}
      <motion.div
        initial={{ opacity: 0, x: 30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.8 }}
        className="absolute -bottom-5 -right-4 hidden items-center gap-3 rounded-xl border border-orange-100 bg-white px-5 py-4 shadow-xl sm:flex"
      >
        <div className="rounded-lg bg-orange-100 p-2 text-[#FF6B00]">
          <CheckCircle2 size={20} />
        </div>

        <div className="text-left">
          <p className="text-xs font-bold text-slate-900">
            Workforce Overview
          </p>

          <p className="text-[11px] text-slate-400">
            Everything in one place
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}