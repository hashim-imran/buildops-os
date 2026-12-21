"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  DollarSign,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useSitePulse } from "@/lib/sitepulse-store";
import { canViewFinancials } from "@/lib/rbac";

export default function CommandOverviewPage() {
  const { state } = useSitePulse();
  const showFinancials = canViewFinancials(state.roleMode);
  const pid = state.selectedProjectId;

  const projects =
    pid === "ALL" ? state.projects : state.projects.filter((p) => p.id === pid);
  const employees =
    pid === "ALL" ? state.employees : state.employees.filter((e) => e.projectId === pid);
  const tasks =
    pid === "ALL" ? state.tasks : state.tasks.filter((t) => t.projectId === pid);
  const incidents =
    pid === "ALL" ? state.incidents : state.incidents.filter((i) => i.projectId === pid);

  const clockedIn = employees.filter((e) => e.clockState === "CLOCKED_IN").length;
  const pendingLeaves = state.leaveRequests.filter((l) => l.status === "PENDING").length;
  const openIncidents = incidents.filter((i) => i.status !== "RESOLVED").length;
  const totalBudget = projects.reduce((acc, p) => acc + p.budgetUsd, 0);
  const totalSpent = projects.reduce((acc, p) => acc + p.spentUsd, 0);
  const totalRemaining = Math.max(0, totalBudget - totalSpent);

  // 100% real data points for smooth Option B AreaChart:
  // If multiple projects exist, plot per project; if 1 project exists, plot its real tasks/buildings so the curve stays crisp & meaningful.
  const chartData =
    projects.length > 1
      ? projects.map((p) => ({
          name: p.code,
          Budget: p.budgetUsd,
          Spent: p.spentUsd,
        }))
      : projects.length === 1
        ? tasks.length > 0
          ? [
              { name: "Start", Budget: 0, Spent: 0 },
              ...tasks.map((t, i) => ({
                name: t.floor || `Task ${i + 1}`,
                Budget: t.budgetUsd,
                Spent: t.spentUsd,
              })),
            ]
          : [
              { name: "Start", Budget: 0, Spent: 0 },
              {
                name: projects[0]!.code,
                Budget: projects[0]!.budgetUsd,
                Spent: projects[0]!.spentUsd,
              },
            ]
        : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-[#DF6111] ring-1 ring-orange-200">
            Live Operations Pulse
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#114B5F]">
            Command Overview
          </h1>
          <p className="text-sm text-slate-500">
            Real-time snapshot of crews, tasks, compliance, and labor spend across your active sites.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/projects"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#DF6111] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#c8550e]"
          >
            Open Projects <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/dashboard/attendance"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#114B5F]/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#114B5F] hover:bg-orange-50/40"
          >
            Live Crew
          </Link>
        </div>
      </div>

      {/* Bento KPI Grid — First 3 uniform Burnt Orange (#DF6111), 4th Pure Red (#C81E1E) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Active Crew On-Site</span>
            <Clock className="h-4 w-4 text-[#DF6111]" />
          </div>
          <div className="mt-3 text-3xl font-bold text-[#114B5F]">
            {clockedIn}
            <span className="ml-1.5 text-sm font-normal text-slate-400">
              / {employees.length}
            </span>
          </div>
          <p className="mt-1 text-xs font-semibold text-[#DF6111]">
            Synced with Live Crew clock
          </p>
        </div>

        {showFinancials && (
          <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Labor Spend vs Budget</span>
              <DollarSign className="h-4 w-4 text-[#DF6111]" />
            </div>
            <div className="mt-3 text-3xl font-bold text-[#114B5F]">
              ${totalSpent.toLocaleString()}
              <span className="ml-1.5 text-sm font-normal text-slate-400">
                / ${totalBudget.toLocaleString()}
              </span>
            </div>
            <p className="mt-1 text-xs font-semibold text-[#DF6111]">
              {totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0}% utilized
            </p>
          </div>
        )}

        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Pending Leave Approvals</span>
            <CalendarClock className="h-4 w-4 text-[#DF6111]" />
          </div>
          <div className="mt-3 text-3xl font-bold text-[#114B5F]">{pendingLeaves}</div>
          <Link
            href="/dashboard/leave"
            className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#DF6111] hover:underline"
          >
            Review queue <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Open Site Incidents</span>
            <AlertTriangle className="h-4 w-4 text-[#DF6111]" />
          </div>
          <div className="mt-3 text-3xl font-bold text-[#114B5F]">{openIncidents}</div>
          <Link
            href="/dashboard/evidence"
            className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#DF6111] hover:underline"
          >
            Inspect reports <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {/* Main Bento Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {showFinancials && (
        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-xs lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#114B5F]">
                Project Budget vs Actual Spend
              </h2>
              <p className="text-xs text-slate-500">
                Real-time budget allocation and settled labor spend across active sites.
              </p>
            </div>
            <Link
              href="/dashboard/analytics"
              className="text-xs font-semibold text-[#DF6111] hover:underline"
            >
              Full Financials →
            </Link>
          </div>

          {/* Option B Top 3 KPI Summary Pills */}
          <div className="mb-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div className="rounded-xl border border-teal-100 bg-teal-50/50 px-3.5 py-2.5">
              <div className="text-[11px] font-semibold text-[#114B5F]/80">Total Budget</div>
              <div className="mt-0.5 text-lg font-bold text-[#114B5F]">
                ${totalBudget.toLocaleString()}
              </div>
            </div>
            <div className="rounded-xl border border-orange-200/80 bg-orange-50/60 px-3.5 py-2.5">
              <div className="text-[11px] font-semibold text-[#DF6111]">Actual Spend</div>
              <div className="mt-0.5 text-lg font-bold text-[#DF6111]">
                ${totalSpent.toLocaleString()}
              </div>
            </div>
            <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/60 px-3.5 py-2.5">
              <div className="text-[11px] font-semibold text-emerald-700">Remaining</div>
              <div className="mt-0.5 text-lg font-bold text-emerald-700">
                ${totalRemaining.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="h-56 w-full">
            {chartData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">
                Create a project to view live budget vs. spend analytics.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="buildopsBudgetFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#114B5F" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#114B5F" stopOpacity={0.01} />
                    </linearGradient>
                    <linearGradient id="buildopsSpendFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#DF6111" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#DF6111" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1e7df" />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "#64748b" }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: "#64748b" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      border: "none",
                      borderRadius: "12px",
                      color: "#ffffff",
                      fontSize: "12px",
                    }}
                    itemStyle={{ color: "#ffffff" }}
                    labelStyle={{ color: "#fdba74", fontWeight: 600 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="Budget"
                    stroke="#114B5F"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#buildopsBudgetFill)"
                  />
                  <Area
                    type="monotone"
                    dataKey="Spent"
                    stroke="#DF6111"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#buildopsSpendFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
        )}

        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#114B5F]">Active Tasks</h2>
            <Building2 className="h-4 w-4 text-[#DF6111]" />
          </div>
          <ul className="space-y-3">
            {tasks.map((t) => {
              const pct = Math.min(100, Math.round((t.workedHours / Math.max(1, t.targetHours)) * 100));
              return (
                <li
                  key={t.id}
                  className="rounded-xl border border-orange-100/70 bg-[#FFFAF6] p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-semibold text-[#114B5F]">{t.title}</span>
                    <span className="shrink-0 rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-[#DF6111]">
                      {t.status}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                    <span>{t.crewName}</span>
                    <span>
                      {t.workedHours}h / {t.targetHours}h
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-orange-100">
                    <div
                      className="h-full rounded-full bg-[#DF6111]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Quick Crew Strip */}
      <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-xs">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#DF6111]" />
            <h2 className="text-base font-bold text-[#114B5F]">Field Crew Status</h2>
          </div>
          <Link
            href="/dashboard/workforce"
            className="text-xs font-semibold text-[#DF6111] hover:underline"
          >
            Manage Directory
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {employees.map((e) => (
            <div
              key={e.id}
              className="flex items-center justify-between rounded-xl border border-orange-100/80 p-3"
            >
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-[#114B5F]">{e.name}</div>
                <div className="truncate text-xs text-slate-500">{e.role}</div>
              </div>
              <span
                className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  e.clockState === "CLOCKED_IN"
                    ? "bg-orange-50 text-[#DF6111]"
                    : e.clockState === "ON_BREAK"
                      ? "bg-amber-50 text-amber-700"
                      : "bg-slate-100 text-slate-600"
                }`}
              >
                <CheckCircle2 className="h-3 w-3" />
                {e.clockState.replace("_", " ")}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
