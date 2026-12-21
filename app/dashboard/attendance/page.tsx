"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Calendar, Clock, Coffee, DollarSign, LogIn, LogOut, Search } from "lucide-react";
import { useSitePulse } from "@/lib/sitepulse-store";

const SHIFT_TARGET_HOURS = 8;

function formatDuration(hours: number): string {
  const totalMins = Math.max(0, Math.round(hours * 60));
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

function formatMinutes(minutes: number): string {
  const total = Math.max(0, Math.round(minutes));
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export default function AttendancePage() {
  const { state, refreshWorkspace, toggleEmployeeClock, approveFloorBudget, approveTaskExtraHours } =
    useSitePulse();
  const pid = state.selectedProjectId;
  const isAdmin = state.roleMode === "ADMIN";
  const canApproveTime = state.roleMode === "ADMIN" || state.roleMode === "MANAGER";

  const [search, setSearch] = useState("");
  const [selectedEmpId, setSelectedEmpId] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [clockBlockMsg, setClockBlockMsg] = useState<string | null>(null);
  const [approveTarget, setApproveTarget] = useState<{
    taskId: string;
    taskTitle: string;
    floorLabel: string;
    spentUsd: number;
    budgetUsd: number;
  } | null>(null);
  const [extraBudget, setExtraBudget] = useState("1000");

  const [extraTimeTarget, setExtraTimeTarget] = useState<{
    taskId: string;
    taskTitle: string;
    empName: string;
    targetHours: number;
  } | null>(null);
  const [extraTimeVal, setExtraTimeVal] = useState("1");
  const [extraTimeUnit, setExtraTimeUnit] = useState<"HOURS" | "MINUTES">("HOURS");

  const hasClockedInCrew = state.employees.some((e) => e.clockState === "CLOCKED_IN");

  // Auto-sync every 20s while crew is clocked in so completed working hours auto clock-out live
  useEffect(() => {
    if (!hasClockedInCrew) return;
    const timer = setInterval(() => {
      void refreshWorkspace();
    }, 20_000);
    return () => clearInterval(timer);
  }, [hasClockedInCrew, refreshWorkspace]);

  const employees =
    pid === "ALL" ? state.employees : state.employees.filter((e) => e.projectId === pid);

  const filteredLogs = (state.timeLogs ?? []).filter((log) => {
    if (pid !== "ALL" && log.projectId !== pid) return false;
    if (selectedEmpId && log.employeeId !== selectedEmpId) return false;
    if (selectedDate && log.date !== selectedDate) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        log.employeeName.toLowerCase().includes(q) ||
        log.employeeNumber.toLowerCase().includes(q) ||
        log.date.includes(q)
      );
    }
    return true;
  });

  const totalFilteredHours = filteredLogs.reduce((sum, l) => sum + l.workedHours, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#114B5F]">Live Crew &amp; Time Tracking</h1>
        <p className="text-sm text-slate-500">
          Real-time site clock controls and searchable employee clock-in / clock-out records by date.
        </p>
      </div>

      {clockBlockMsg && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>{clockBlockMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setClockBlockMsg(null)}
            className="text-xs font-bold text-red-600 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Live Clock Controls */}
      <div className="overflow-x-auto rounded-2xl border border-orange-100 bg-white shadow-xs">
        <div className="border-b border-orange-100/80 px-4 py-3 text-sm font-bold text-[#114B5F]">
          Live Crew Status ({employees.length})
        </div>
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 bg-[#FFFAF6] text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Employee</th>
              <th className="px-4 py-3">Active Building / Floor &amp; Task</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Last Event</th>
              <th className="px-4 py-3 text-right">Quick Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {employees.map((e) => {
              const activeTask = state.tasks.find(
                (t) => t.assignedEmployeeId === e.id && t.status !== "DONE",
              );
              const bName = activeTask
                ? (state.projects
                    .flatMap((p) => p.buildings)
                    .find((b) => b.id === activeTask.buildingId)?.name ?? "Site")
                : null;
              const floorTasks = activeTask
                ? state.tasks.filter(
                    (t) =>
                      t.buildingId === activeTask.buildingId && t.floor === activeTask.floor,
                  )
                : [];
              const floorBudgetSum = floorTasks.reduce((s, t) => s + t.budgetUsd, 0);
              const floorSpentSum = floorTasks.reduce((s, t) => s + t.spentUsd, 0);
              const isFloorExhausted =
                !!activeTask &&
                floorTasks.length > 0 &&
                floorBudgetSum > 0 &&
                floorSpentSum >= floorBudgetSum;
              const isAssignedHoursDone =
                !!activeTask &&
                activeTask.targetHours > 0 &&
                activeTask.workedHours >= activeTask.targetHours;
              return (
                <tr key={e.id}>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-[#114B5F]">{e.name}</div>
                    <div className="text-xs text-slate-500">
                      {e.number} • {e.crew}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {activeTask ? (
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-[#114B5F]">
                          <span>
                            {bName} • {activeTask.floor} ({activeTask.workType})
                          </span>
                          {isFloorExhausted && (
                            <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-600 ring-1 ring-red-200">
                              Budget Exhausted
                            </span>
                          )}
                          {isAssignedHoursDone && (
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                              Assigned Hours Done
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500">{activeTask.title}</div>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {isFloorExhausted && isAdmin && (
                            <button
                              type="button"
                              onClick={() => {
                                setApproveTarget({
                                  taskId: activeTask.id,
                                  taskTitle: activeTask.title,
                                  floorLabel: `${bName} • ${activeTask.floor}`,
                                  spentUsd: floorSpentSum,
                                  budgetUsd: floorBudgetSum,
                                });
                                setExtraBudget("1000");
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2 py-0.5 text-[11px] font-bold text-white hover:bg-red-700"
                            >
                              <DollarSign className="h-3 w-3" /> Approve Extra Budget
                            </button>
                          )}
                          {isAssignedHoursDone && canApproveTime && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setExtraTimeTarget({
                                    taskId: activeTask.id,
                                    taskTitle: activeTask.title,
                                    empName: e.name,
                                    targetHours: activeTask.targetHours,
                                  });
                                  setExtraTimeVal("1");
                                  setExtraTimeUnit("HOURS");
                                }}
                                className="inline-flex items-center gap-1 rounded-lg bg-[#114B5F] px-2 py-0.5 text-[11px] font-bold text-white hover:bg-[#0d3b4b]"
                              >
                                <Clock className="h-3 w-3" /> Approve Extra Time
                              </button>
                              <Link
                                href="/dashboard/projects"
                                className="inline-flex items-center rounded-lg bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-[#DF6111] hover:bg-orange-100"
                              >
                                Assign Next Task →
                              </Link>
                            </>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs text-slate-400">No active task assigned</span>
                        <Link
                          href="/dashboard/projects"
                          className="rounded-lg bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-[#DF6111] hover:bg-orange-100"
                        >
                          Assign task →
                        </Link>
                      </div>
                    )}
                  </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      e.clockState === "CLOCKED_IN"
                        ? "bg-orange-50 text-[#DF6111]"
                        : e.clockState === "ON_BREAK"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    <Clock className="h-3 w-3" />
                    {e.clockState.replace("_", " ")}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-slate-500">{e.lastClockAt}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      disabled={!activeTask || e.clockState === "CLOCKED_IN"}
                      title={
                        !activeTask
                          ? "Assign an active task first"
                          : isFloorExhausted
                            ? "Floor budget exhausted — Admin approval required"
                            : e.clockState === "CLOCKED_IN"
                              ? "Already clocked in"
                              : "Clock In / Resume Shift"
                      }
                      onClick={() => {
                        if (isAssignedHoursDone && activeTask) {
                          setClockBlockMsg(
                            `Clock-In Blocked for ${e.name}: Assigned working hours (${formatDuration(activeTask.targetHours)}) for '${activeTask.title}' are complete. Assign a new task or get Admin / Project Manager approval for extra working time.`,
                          );
                          return;
                        }
                        if (isFloorExhausted && activeTask) {
                          setClockBlockMsg(
                            `Clock-In Blocked for ${e.name}: Budget for ${bName} • ${activeTask.floor} is exhausted ($${floorSpentSum.toLocaleString()} / $${floorBudgetSum.toLocaleString()}). Work is paused until an Admin approves additional budget for this floor.`,
                          );
                          return;
                        }
                        setClockBlockMsg(null);
                        toggleEmployeeClock(e.id, "CLOCKED_IN");
                      }}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40 ${
                        isFloorExhausted || isAssignedHoursDone
                          ? "bg-red-500 hover:bg-red-600"
                          : "bg-[#DF6111] hover:bg-[#c8550e]"
                      }`}
                    >
                      <LogIn className="h-3 w-3" /> In
                    </button>
                    <button
                      type="button"
                      disabled={!activeTask || e.clockState !== "CLOCKED_IN"}
                      title={
                        !activeTask
                          ? "Assign an active task first"
                          : e.clockState !== "CLOCKED_IN"
                            ? "Clock in first to take a break"
                            : "On Break"
                      }
                      onClick={() => toggleEmployeeClock(e.id, "ON_BREAK")}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Coffee className="h-3 w-3" /> Break
                    </button>
                    <button
                      type="button"
                      disabled={e.clockState === "CLOCKED_OUT"}
                      title={e.clockState === "CLOCKED_OUT" ? "Already clocked out" : "Clock Out"}
                      onClick={() => toggleEmployeeClock(e.id, "CLOCKED_OUT")}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <LogOut className="h-3 w-3" /> Out
                    </button>
                  </div>
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Employee Time & Clock History Search */}
      <div className="space-y-4 rounded-2xl border border-orange-100 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#114B5F]">
              Clock-In / Clock-Out Time Records
            </h2>
            <p className="text-xs text-slate-500">
              Search any employee or date to inspect exact shift hours.
            </p>
          </div>
          <div className="rounded-xl bg-orange-50 px-3.5 py-2 text-xs font-bold text-[#DF6111] ring-1 ring-orange-200">
            Total Worked: {formatDuration(totalFilteredHours)} ({totalFilteredHours.toFixed(2)} hrs) •{" "}
            {filteredLogs.length} entries
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employee name, ID, or YYYY-MM-DD..."
              className="w-full rounded-xl border border-slate-200 bg-[#FFFAF6] py-2 pl-9 pr-3 text-sm focus:border-[#DF6111] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter time records by employee"
            value={selectedEmpId}
            onChange={(e) => setSelectedEmpId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-[#114B5F]"
          >
            <option value="">All employees</option>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name} ({e.number})
              </option>
            ))}
          </select>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Calendar className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="date"
                aria-label="Filter time records by date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-8 pr-2 text-sm text-[#114B5F]"
              />
            </div>
            {(search || selectedEmpId || selectedDate) && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedEmpId("");
                  setSelectedDate("");
                }}
                className="rounded-xl border border-orange-200 bg-orange-50 px-3 py-2 text-xs font-semibold text-[#DF6111]"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-100">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-[#FFFAF6] text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Date</th>
                <th className="px-4 py-2.5">Employee</th>
                <th className="px-4 py-2.5">Clock In</th>
                <th className="px-4 py-2.5">Clock Out</th>
                <th className="px-4 py-2.5">Break</th>
                <th className="px-4 py-2.5">Worked</th>
                <th className="px-4 py-2.5">Remaining (Assigned Target)</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-xs text-slate-500">
                    No clock-in / clock-out records match these filters.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const empTask = state.tasks.find(
                    (t) => t.assignedEmployeeId === log.employeeId && t.status !== "DONE",
                  );
                  const shiftTarget =
                    empTask && empTask.targetHours > 0
                      ? empTask.targetHours
                      : SHIFT_TARGET_HOURS;
                  const remainingHrs = Math.max(0, shiftTarget - log.workedHours);
                  return (
                    <tr key={log.id}>
                      <td className="px-4 py-2.5 font-medium text-[#114B5F]">{log.date}</td>
                      <td className="px-4 py-2.5">
                        <div className="font-semibold text-[#114B5F]">{log.employeeName}</div>
                        <div className="text-xs text-slate-400">{log.employeeNumber}</div>
                      </td>
                      <td className="px-4 py-2.5 text-slate-700">{log.clockIn}</td>
                      <td className="px-4 py-2.5 text-slate-700">
                        {log.clockOut ?? <span className="text-xs text-[#DF6111]">In progress</span>}
                      </td>
                      <td className="px-4 py-2.5 text-slate-600">
                        {formatMinutes(log.breakMinutes)}
                        {log.status === "ACTIVE" &&
                          state.employees.find((emp) => emp.id === log.employeeId)?.clockState ===
                            "ON_BREAK" && (
                            <span className="ml-1.5 rounded-full bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                              On break
                            </span>
                          )}
                      </td>
                      <td className="px-4 py-2.5 font-bold text-[#DF6111]">
                        {formatDuration(log.workedHours)}{" "}
                        <span className="text-[11px] font-medium text-slate-400">
                          ({log.workedHours.toFixed(2)}h)
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-xs font-semibold text-slate-600">
                        {remainingHrs > 0 ? (
                          <span>{formatDuration(remainingHrs)} remaining</span>
                        ) : (
                          <span className="text-emerald-600">Shift met (0m left)</span>
                        )}
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            log.status === "ACTIVE"
                              ? "bg-orange-50 text-[#DF6111]"
                              : log.status === "PARTIAL"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Admin / Project Manager Extra Working Time Approval Modal */}
      {extraTimeTarget && canApproveTime && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <h2 className="text-base font-bold text-[#114B5F]">
              Approve Extra Working Time — {extraTimeTarget.empName}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Assigned hours ({formatDuration(extraTimeTarget.targetHours)}) for{" "}
              <strong>{extraTimeTarget.taskTitle}</strong> are complete. Approve additional time to
              unlock Clock-In, or assign a new task in Projects &amp; Tasks.
            </p>
            <div className="mt-3 flex gap-2">
              <input
                type="number"
                min={1}
                value={extraTimeVal}
                onChange={(e) => setExtraTimeVal(e.target.value)}
                className="w-28 rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#114B5F]"
              />
              <select
                value={extraTimeUnit}
                onChange={(e) => setExtraTimeUnit(e.target.value as "HOURS" | "MINUTES")}
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#114B5F]"
              >
                <option value="HOURS">Hours</option>
                <option value="MINUTES">Minutes</option>
              </select>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setExtraTimeTarget(null)}
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const raw = Math.max(1, Number(extraTimeVal) || 1);
                  const addedHrs =
                    extraTimeUnit === "MINUTES"
                      ? Math.round((raw / 60) * 100) / 100
                      : raw;
                  approveTaskExtraHours(extraTimeTarget.taskId, addedHrs);
                  setClockBlockMsg(null);
                  setExtraTimeTarget(null);
                }}
                className="rounded-xl bg-[#DF6111] px-4 py-2 text-xs font-bold text-white hover:bg-[#c8550e]"
              >
                Approve &amp; Unlock Clock-In
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Extra Budget Approval Modal (Unlocks Exhausted Floor Clock-In) */}
      {approveTarget && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <h2 className="text-base font-bold text-[#114B5F]">
              Approve Extra Budget — {approveTarget.floorLabel}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Current floor spend is{" "}
              <strong>
                ${approveTarget.spentUsd.toLocaleString()} / $
                {approveTarget.budgetUsd.toLocaleString()}
              </strong>
              . Approving additional budget for <strong>{approveTarget.taskTitle}</strong> will
              unlock Clock-In for workers on this floor.
            </p>
            <label className="mt-3 block text-xs font-semibold text-slate-600">
              Additional Approved Budget ($ USD)
              <input
                type="number"
                min={100}
                value={extraBudget}
                onChange={(e) => setExtraBudget(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#114B5F] focus:border-[#DF6111] focus:outline-none"
              />
            </label>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setApproveTarget(null)}
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const amt = Math.max(100, Number(extraBudget) || 1000);
                  approveFloorBudget(approveTarget.taskId, amt);
                  setClockBlockMsg(null);
                  setApproveTarget(null);
                }}
                className="rounded-xl bg-[#DF6111] px-4 py-2 text-xs font-bold text-white hover:bg-[#c8550e]"
              >
                Approve &amp; Unlock Clock-In
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
