"use client";

import React, { useMemo, useState } from "react";
import { Download, FileSpreadsheet } from "lucide-react";
import { useSitePulse } from "@/lib/sitepulse-store";

type ReportType = "TASKS" | "TIMELOGS" | "FINANCIALS" | "COMPLIANCE";

function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (v: string | number) => `"${String(v).replaceAll('"', '""')}"`;
  const csv = [headers.map(escape).join(","), ...rows.map((r) => r.map(escape).join(","))].join(
    "\n",
  );
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ReportsPage() {
  const { state } = useSitePulse();
  const [reportType, setReportType] = useState<ReportType>("TASKS");

  const projectMap = useMemo(
    () => new Map(state.projects.map((p) => [p.id, `${p.code} — ${p.name}`])),
    [state.projects],
  );

  const scopeFilter = <T extends { projectId: string }>(arr: T[]) =>
    state.selectedProjectId === "ALL"
      ? arr
      : arr.filter((x) => x.projectId === state.selectedProjectId);

  const scopedTasks = scopeFilter(state.tasks);
  const scopedTimeLogs = scopeFilter(state.timeLogs);
  const scopedProjects =
    state.selectedProjectId === "ALL"
      ? state.projects
      : state.projects.filter((p) => p.id === state.selectedProjectId);
  const scopedPermits = scopeFilter(state.permits);

  function handleExport() {
    const today = new Date().toISOString().slice(0, 10);
    if (reportType === "TASKS") {
      downloadCsv(
        `buildops-tasks-report-${today}.csv`,
        ["Project", "Title", "Floor", "Work Type", "Crew", "Status", "Worked Hours", "Budget ($)", "Spent ($)"],
        scopedTasks.map((t) => [
          projectMap.get(t.projectId) ?? t.projectId,
          t.title,
          t.floor,
          t.workType,
          t.crewName,
          t.status,
          t.workedHours,
          t.budgetUsd,
          t.spentUsd,
        ]),
      );
    } else if (reportType === "TIMELOGS") {
      downloadCsv(
        `buildops-timelogs-report-${today}.csv`,
        ["Employee", "Number", "Project", "Date", "Clock In", "Clock Out", "Worked Hours", "Status"],
        scopedTimeLogs.map((l) => [
          l.employeeName,
          l.employeeNumber,
          projectMap.get(l.projectId) ?? l.projectId,
          l.date,
          l.clockIn,
          l.clockOut ?? "Active",
          l.workedHours,
          l.status,
        ]),
      );
    } else if (reportType === "FINANCIALS") {
      downloadCsv(
        `buildops-financials-report-${today}.csv`,
        ["Code", "Project", "Location", "Status", "Budget ($)", "Spent ($)", "Remaining ($)"],
        scopedProjects.map((p) => [
          p.code,
          p.name,
          p.location,
          p.status,
          p.budgetUsd,
          p.spentUsd,
          p.budgetUsd - p.spentUsd,
        ]),
      );
    } else {
      downloadCsv(
        `buildops-compliance-report-${today}.csv`,
        ["Project", "Permit #", "Type", "Authority", "Expiry", "Status"],
        scopedPermits.map((p) => [
          projectMap.get(p.projectId) ?? p.projectId,
          p.number,
          p.type,
          p.authority,
          p.expiryDate,
          p.status,
        ]),
      );
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Operations Reports</h1>
          <p className="mt-1 text-sm text-slate-500">
            Generate live operational reports across your workspace and export clean CSV files.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-2 rounded-xl bg-[#DF6111] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#c8550e]"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      </div>

      {/* Report Type Selector */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "TASKS", label: `Tasks & Floors (${scopedTasks.length})` },
            { id: "TIMELOGS", label: `Time Cards (${scopedTimeLogs.length})` },
            { id: "FINANCIALS", label: `Project Budgets (${scopedProjects.length})` },
            { id: "COMPLIANCE", label: `Permits & Compliance (${scopedPermits.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setReportType(tab.id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              reportType === tab.id
                ? "bg-[#DF6111] text-white shadow-xs"
                : "border border-slate-200 bg-white text-slate-600 hover:border-orange-200 hover:text-[#DF6111]"
            }`}
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Preview Table */}
      <div className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-xs">
        <div className="overflow-x-auto">
          {reportType === "TASKS" && (
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FFFAF6] text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Task</th>
                  <th className="px-4 py-3">Floor</th>
                  <th className="px-4 py-3">Crew</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Hours</th>
                  <th className="px-4 py-3">Spend / Budget</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {scopedTasks.map((t) => (
                  <tr key={t.id} className="hover:bg-orange-50/30">
                    <td className="px-4 py-3 font-semibold text-slate-900">{t.title}</td>
                    <td className="px-4 py-3 text-slate-600">{t.floor}</td>
                    <td className="px-4 py-3 text-slate-600">{t.crewName}</td>
                    <td className="px-4 py-3 font-semibold text-[#DF6111]">{t.status}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {t.workedHours}/{t.targetHours}h
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      ${t.spentUsd.toLocaleString()} / ${t.budgetUsd.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {reportType === "TIMELOGS" && (
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FFFAF6] text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Clock In</th>
                  <th className="px-4 py-3">Clock Out</th>
                  <th className="px-4 py-3">Hours</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {scopedTimeLogs.map((l) => (
                  <tr key={l.id} className="hover:bg-orange-50/30">
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {l.employeeName} ({l.employeeNumber})
                    </td>
                    <td className="px-4 py-3 text-slate-600">{l.date}</td>
                    <td className="px-4 py-3 text-slate-600">{l.clockIn}</td>
                    <td className="px-4 py-3 text-slate-600">{l.clockOut ?? "On Shift"}</td>
                    <td className="px-4 py-3 font-semibold text-slate-800">{l.workedHours}h</td>
                    <td className="px-4 py-3 font-semibold text-[#DF6111]">{l.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {reportType === "FINANCIALS" && (
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FFFAF6] text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Budget</th>
                  <th className="px-4 py-3">Spent</th>
                  <th className="px-4 py-3">Remaining</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {scopedProjects.map((p) => (
                  <tr key={p.id} className="hover:bg-orange-50/30">
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {p.code} — {p.name}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{p.location}</td>
                    <td className="px-4 py-3 text-slate-700">${p.budgetUsd.toLocaleString()}</td>
                    <td className="px-4 py-3 font-semibold text-[#DF6111]">
                      ${p.spentUsd.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 font-semibold text-emerald-700">
                      ${(p.budgetUsd - p.spentUsd).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {reportType === "COMPLIANCE" && (
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FFFAF6] text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Permit #</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Authority</th>
                  <th className="px-4 py-3">Expiry</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {scopedPermits.map((p) => (
                  <tr key={p.id} className="hover:bg-orange-50/30">
                    <td className="px-4 py-3 font-semibold text-slate-900">{p.number}</td>
                    <td className="px-4 py-3 text-slate-600">{p.type}</td>
                    <td className="px-4 py-3 text-slate-600">{p.authority}</td>
                    <td className="px-4 py-3 text-slate-600">{p.expiryDate}</td>
                    <td className="px-4 py-3 font-semibold text-[#DF6111]">{p.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
