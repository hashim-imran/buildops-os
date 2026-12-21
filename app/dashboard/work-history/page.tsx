"use client";

import React, { useMemo, useState } from "react";
import { Building2, ClipboardCheck, ClipboardList, Clock, FileWarning, History, Search } from "lucide-react";
import { useSitePulse } from "@/lib/sitepulse-store";

type TimelineEntry = {
  id: string;
  type: "TASK" | "TIMELOG" | "DAILY_LOG" | "FORM" | "INCIDENT";
  title: string;
  subtitle: string;
  timestamp: string;
};

export default function WorkHistoryPage() {
  const { state } = useSitePulse();
  const [typeFilter, setTypeFilter] = useState<"ALL" | TimelineEntry["type"]>("ALL");
  const [search, setSearch] = useState("");

  const entries = useMemo<TimelineEntry[]>(() => {
    const scope = <T extends { projectId: string }>(arr: T[]) =>
      state.selectedProjectId === "ALL"
        ? arr
        : arr.filter((x) => x.projectId === state.selectedProjectId);

    const list: TimelineEntry[] = [];

    for (const t of scope(state.tasks)) {
      const historyNote = t.floorHistory?.length
        ? ` • ${t.floorHistory.join(" | ")}`
        : "";
      list.push({
        id: `task-${t.id}`,
        type: "TASK",
        title: `Task [${t.status}]: ${t.title} (${t.assignedEmployeeName})`,
        subtitle: `${t.floor} • ${t.workType} • Crew: ${t.crewName}${historyNote}`,
        timestamp: t.dueDate,
      });
    }

    for (const l of scope(state.timeLogs)) {
      list.push({
        id: `time-${l.id}`,
        type: "TIMELOG",
        title: `Time Card: ${l.employeeName} (${l.workedHours}h)`,
        subtitle: `Clock In ${l.clockIn} → ${l.clockOut ?? "Active Shift"} • ${l.status}`,
        timestamp: l.date,
      });
    }

    for (const d of scope(state.dailyLogs)) {
      list.push({
        id: `daily-${d.id}`,
        type: "DAILY_LOG",
        title: `Daily Log by ${d.author} (${d.headcount} crew)`,
        subtitle: `${d.weather} • ${d.summary}`,
        timestamp: d.date,
      });
    }

    for (const f of scope(state.formSubmissions)) {
      list.push({
        id: `form-${f.id}`,
        type: "FORM",
        title: `Form [${f.status}]: ${f.templateTitle}`,
        subtitle: `By ${f.submittedBy} • ${f.checkedCount}/${f.totalCount} items verified`,
        timestamp: f.submittedAt,
      });
    }

    for (const i of scope(state.incidents)) {
      list.push({
        id: `inc-${i.id}`,
        type: "INCIDENT",
        title: `Incident [${i.severity}]: ${i.title}`,
        subtitle: `${i.category} • Status: ${i.status} • Reported by ${i.reportedBy}`,
        timestamp: i.reportedAt,
      });
    }

    return list
      .filter((item) => {
        if (typeFilter !== "ALL" && item.type !== typeFilter) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          return (
            item.title.toLowerCase().includes(q) ||
            item.subtitle.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [
    state.tasks,
    state.timeLogs,
    state.dailyLogs,
    state.formSubmissions,
    state.incidents,
    state.selectedProjectId,
    typeFilter,
    search,
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Work History</h1>
        <p className="mt-1 text-sm text-slate-500">
          Complete chronological audit log across tasks, floor moves, time cards, daily logs,
          submitted checklists, and incidents.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(["ALL", "TASK", "TIMELOG", "DAILY_LOG", "FORM", "INCIDENT"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                typeFilter === t
                  ? "bg-[#DF6111] text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-orange-200"
              }`}
            >
              {t.replace("_", " ")}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Filter by employee, floor, crew..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs focus:border-[#DF6111] focus:outline-none"
          />
        </div>
      </div>

      <div className="space-y-3">
        {entries.length === 0 ? (
          <div className="rounded-2xl border border-orange-100 bg-white p-10 text-center text-sm text-slate-500">
            <History className="mx-auto mb-2 h-8 w-8 text-orange-300" />
            No matching work history records found.
          </div>
        ) : (
          entries.map((entry) => {
            const Icon =
              entry.type === "TASK"
                ? Building2
                : entry.type === "TIMELOG"
                  ? Clock
                  : entry.type === "DAILY_LOG"
                    ? ClipboardList
                    : entry.type === "FORM"
                      ? ClipboardCheck
                      : FileWarning;

            return (
              <div
                key={entry.id}
                className="flex items-start justify-between gap-4 rounded-2xl border border-orange-100 bg-white p-4 shadow-xs"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#DF6111]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900">{entry.title}</div>
                    <div className="mt-0.5 text-xs text-slate-500">{entry.subtitle}</div>
                  </div>
                </div>
                <span className="shrink-0 text-xs font-medium text-slate-400">
                  {entry.timestamp}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
