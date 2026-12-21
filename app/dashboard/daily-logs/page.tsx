"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Building2,
  ClipboardList,
  Clock,
  ListChecks,
  Plus,
  Users,
} from "lucide-react";
import { useSitePulse } from "@/lib/sitepulse-store";

function formatDur(hours: number): string {
  const totalMins = Math.max(0, Math.round(hours * 60));
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export default function DailyLogsPage() {
  const { state, addDailyLog } = useSitePulse();
  const pid = state.selectedProjectId;

  const [weather, setWeather] = useState("Clear, 6°C");
  const [headcount, setHeadcount] = useState("15");
  const [summary, setSummary] = useState("");

  const scopedEmployees = useMemo(
    () => (pid === "ALL" ? state.employees : state.employees.filter((e) => e.projectId === pid)),
    [state.employees, pid],
  );

  const scopedTasks = useMemo(
    () => (pid === "ALL" ? state.tasks : state.tasks.filter((t) => t.projectId === pid)),
    [state.tasks, pid],
  );

  const activeTasks = useMemo(
    () => scopedTasks.filter((t) => t.status !== "DONE"),
    [scopedTasks],
  );

  const logs = useMemo(
    () => (pid === "ALL" ? state.dailyLogs : state.dailyLogs.filter((l) => l.projectId === pid)),
    [state.dailyLogs, pid],
  );

  const buildingNameOf = (bId: string) =>
    state.projects.flatMap((p) => p.buildings).find((b) => b.id === bId)?.name ?? "Site Building";

  const clockedInEmps = scopedEmployees.filter((e) => e.clockState === "CLOCKED_IN");
  const onBreakEmps = scopedEmployees.filter((e) => e.clockState === "ON_BREAK");
  const clockedOutEmps = scopedEmployees.filter((e) => e.clockState === "CLOCKED_OUT");

  const budgetsExhaustedCount = activeTasks.filter(
    (t) => t.budgetUsd > 0 && t.spentUsd >= t.budgetUsd,
  ).length;

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!summary.trim()) return;
    addDailyLog({
      projectId: pid === "ALL" ? (state.projects[0]?.id ?? "") : pid,
      date: new Date().toISOString().slice(0, 10),
      weather: weather.trim() || "Clear",
      headcount: Math.max(0, Number(headcount) || clockedInEmps.length),
      summary: summary.trim(),
      author: "Site Supervisor",
    });
    setSummary("");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-[#114B5F]">Daily Logs</h1>
          <p className="text-sm text-slate-500">
            Live crew clock-in status, floor task budgets, burn rates, and daily field summaries.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-[#DF6111] ring-1 ring-orange-200">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#DF6111]" />
          Live Operations
        </span>
      </div>

      {/* Top 3 Live KPI Cards (Matching Enterprise Live Board) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Active Tasks</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-50 text-slate-600">
              <ListChecks className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-3xl font-bold text-slate-900">{activeTasks.length}</div>
          <p className="mt-1 text-xs text-slate-400">
            Across {new Set(activeTasks.map((t) => `${t.buildingId}-${t.floor}`)).size} active
            floors
          </p>
        </div>

        <div className="rounded-2xl bg-[#DF6111] p-5 text-white shadow-md shadow-orange-600/20">
          <div className="flex items-center justify-between text-xs font-semibold text-orange-100">
            <span>Workers Clocked In</span>
            <Users className="h-5 w-5 text-orange-200" />
          </div>
          <div className="mt-3 text-3xl font-bold">{clockedInEmps.length}</div>
          <p className="mt-1 text-xs text-orange-100/90">
            {onBreakEmps.length} on break • {clockedOutEmps.length} clocked out
          </p>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Budgets Exhausted</span>
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                budgetsExhaustedCount > 0
                  ? "bg-red-50 text-red-600"
                  : "bg-slate-50 text-slate-500"
              }`}
            >
              <AlertTriangle className="h-4 w-4" />
            </span>
          </div>
          <div
            className={`mt-3 text-3xl font-bold ${
              budgetsExhaustedCount > 0 ? "text-red-600" : "text-slate-900"
            }`}
          >
            {budgetsExhaustedCount}
          </div>
          <p className="mt-1 text-xs text-slate-400">
            {budgetsExhaustedCount > 0
              ? "Admin approval required on exhausted floors"
              : "All active task budgets healthy"}
          </p>
        </div>
      </div>

      {/* Who Is Clocked In / On Break / Clocked Out */}
      <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-xs">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#114B5F]">
            Live Crew Clock-In / Clock-Out Roster ({scopedEmployees.length})
          </h2>
          <div className="flex gap-3 text-xs font-semibold">
            <span className="text-emerald-700">In: {clockedInEmps.length}</span>
            <span className="text-amber-700">Break: {onBreakEmps.length}</span>
            <span className="text-slate-500">Out: {clockedOutEmps.length}</span>
          </div>
        </div>

        {scopedEmployees.length === 0 ? (
          <p className="text-xs text-slate-400">No employees assigned to this project yet.</p>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {scopedEmployees.map((emp) => {
              const empTask = activeTasks.find((t) => t.assignedEmployeeId === emp.id);
              return (
                <div
                  key={emp.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-[#FFFAF6] px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-[#114B5F]">
                      {emp.name}{" "}
                      <span className="text-xs font-normal text-slate-400">({emp.number})</span>
                    </div>
                    <div className="truncate text-xs text-slate-500">
                      {empTask
                        ? `${buildingNameOf(empTask.buildingId)} • ${empTask.floor} — ${empTask.title}`
                        : "No active task"}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      emp.clockState === "CLOCKED_IN"
                        ? "bg-emerald-50 text-emerald-700"
                        : emp.clockState === "ON_BREAK"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-slate-200/70 text-slate-600"
                    }`}
                  >
                    {emp.clockState === "CLOCKED_IN"
                      ? "CLOCKED IN"
                      : emp.clockState === "ON_BREAK"
                        ? "ON BREAK"
                        : "CLOCKED OUT"}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Live Task & Floor Budget Cards Grid */}
      <div>
        <h2 className="mb-3 text-sm font-bold text-[#114B5F]">
          Active Floor Tasks &amp; Labor Budgets ({activeTasks.length})
        </h2>
        {activeTasks.length === 0 ? (
          <div className="rounded-2xl border border-orange-100 bg-white p-8 text-center text-xs text-slate-500">
            No active tasks right now. Assign a task in Projects &amp; Tasks to track live floor
            budgets here.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {activeTasks.map((t) => {
              const assignedEmp = state.employees.find((e) => e.id === t.assignedEmployeeId);
              const isLive = assignedEmp?.clockState === "CLOCKED_IN";
              const usedPct =
                t.budgetUsd > 0 ? Math.min(100, (t.spentUsd / t.budgetUsd) * 100) : 0;
              const remainingUsd = Math.max(0, t.budgetUsd - t.spentUsd);
              const overUsd = Math.max(0, t.spentUsd - t.budgetUsd);
              const exhausted = t.budgetUsd > 0 && t.spentUsd >= t.budgetUsd;
              const burnRate = isLive && assignedEmp ? assignedEmp.hourlyRateUsd : 0;
              const remainingHours = Math.max(0, t.targetHours - t.workedHours);

              return (
                <div
                  key={t.id}
                  className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs ${
                    exhausted ? "border-red-300 ring-1 ring-red-100" : "border-orange-100"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-bold text-slate-900">{t.title}</h3>
                        <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                          <Building2 className="h-3.5 w-3.5 text-[#DF6111]" />
                          <span className="truncate">
                            {buildingNameOf(t.buildingId)} • {t.floor}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          isLive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        • {isLive ? "Live" : "Paused"}
                      </span>
                    </div>

                    {/* Time Progress */}
                    <div className="mt-4">
                      <div className="font-mono text-2xl font-bold tracking-tight text-slate-800">
                        {formatDur(t.workedHours)}{" "}
                        <span className="text-sm font-medium text-slate-400">
                          / {formatDur(t.targetHours)}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                        <Clock className="h-3.5 w-3.5 text-[#DF6111]" />
                        {isLive && assignedEmp ? (
                          <span className="font-semibold text-emerald-700">
                            Active: {assignedEmp.name} • {formatDur(remainingHours)} left
                          </span>
                        ) : (
                          <span>
                            Paused — {assignedEmp ? `${assignedEmp.name} off clock` : "unassigned"}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Budget Progress Bar */}
                    <div className="mt-4">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className={exhausted ? "text-red-600" : "text-slate-600"}>
                          Used {usedPct.toFixed(1)}% (${t.spentUsd.toLocaleString()})
                        </span>
                        <span className={exhausted ? "text-red-600" : "text-slate-500"}>
                          {exhausted
                            ? "Budget Exhausted"
                            : `$${remainingUsd.toLocaleString()} left`}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full transition-all ${
                            exhausted ? "bg-red-500" : "bg-[#DF6111]"
                          }`}
                          style={{ width: `${usedPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Bottom 3 Mini Stats */}
                  <div className="mt-4 grid grid-cols-3 border-t border-slate-100 pt-3 text-center text-xs">
                    <div>
                      <div className="font-bold text-slate-900">{isLive ? 1 : 0}</div>
                      <div className="text-[11px] text-slate-400">on clock</div>
                    </div>
                    <div>
                      <div className="font-bold text-slate-900">${burnRate.toFixed(2)}/hr</div>
                      <div className="text-[11px] text-slate-400">burn</div>
                    </div>
                    <div>
                      <div
                        className={`font-bold ${overUsd > 0 ? "text-red-600" : "text-slate-900"}`}
                      >
                        ${overUsd.toLocaleString()}
                      </div>
                      <div className="text-[11px] text-slate-400">over</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Written Daily Site Log Entry Form */}
      <div className="space-y-4 border-t border-orange-100 pt-6">
        <h2 className="text-base font-bold text-[#114B5F]">Daily Supervisor Field Notes</h2>

        <form
          onSubmit={handleAdd}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-orange-100 bg-white p-4 shadow-xs sm:grid-cols-3"
        >
          <input
            value={weather}
            onChange={(e) => setWeather(e.target.value)}
            placeholder="Weather (e.g., Clear, 6°C)"
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#DF6111] focus:outline-none"
          />
          <input
            type="number"
            min={0}
            value={headcount}
            onChange={(e) => setHeadcount(e.target.value)}
            placeholder="Headcount"
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#DF6111] focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#DF6111] px-4 py-2 text-sm font-semibold text-white hover:bg-[#c8550e]"
          >
            <Plus className="h-4 w-4" /> Save Daily Log
          </button>
          <textarea
            rows={2}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Work completed today, deliveries, or blockers..."
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#DF6111] focus:outline-none sm:col-span-3"
          />
        </form>

        <div className="space-y-3">
          {logs.map((log) => (
            <div
              key={log.id}
              className="rounded-2xl border border-orange-100 bg-white p-5 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <ClipboardList className="h-4 w-4 text-[#DF6111]" />
                  {log.date} — {log.weather}
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                  {log.headcount} workers • {log.author}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-600">{log.summary}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
