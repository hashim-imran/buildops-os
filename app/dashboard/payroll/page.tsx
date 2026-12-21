"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  DollarSign,
  Download,
  FileText,
  Printer,
  Trash2,
  Users,
  Wallet,
} from "lucide-react";
import { useSitePulse, type PayrollEntry, type PayrollRun } from "@/lib/sitepulse-store";

function downloadPayrollCsv(run: PayrollRun) {
  const headers = [
    "Employee",
    "ID",
    "Rate ($/hr)",
    "Regular Hrs",
    "Overtime Hrs (1.5x)",
    "Paid Leave Hrs",
    "Bonus ($)",
    "Deductions ($)",
    "Gross Pay ($)",
    "Net Pay ($)",
  ];
  const escape = (v: string | number) => `"${String(v).replaceAll('"', '""')}"`;
  const rows = run.entries.map((e) => [
    e.employeeName,
    e.employeeNumber,
    e.hourlyRateUsd,
    e.regularHours,
    e.overtimeHours,
    e.paidLeaveHours,
    e.bonusUsd,
    e.deductionsUsd,
    e.grossPayUsd,
    e.netPayUsd,
  ]);
  const csv = [headers.map(escape).join(","), ...rows.map((r) => r.map(escape).join(","))].join(
    "\n",
  );
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `buildops-os-payroll-${run.periodStart}-to-${run.periodEnd}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function PayrollPage() {
  const {
    state,
    updateEmployeeRate,
    createPayrollRun,
    updatePayrollRunStatus,
    deletePayrollRun,
  } = useSitePulse();

  const today = new Date().toISOString().slice(0, 10);
  const twoWeeksAgo = new Date(Date.now() - 14 * 86_400_000).toISOString().slice(0, 10);

  const [periodStart, setPeriodStart] = useState(twoWeeksAgo);
  const [periodEnd, setPeriodEnd] = useState(today);
  const [adjustments, setAdjustments] = useState<
    Record<string, { bonus: string; deductions: string }>
  >({});
  const [rateDrafts, setRateDrafts] = useState<Record<string, string>>({});
  const [paySlip, setPaySlip] = useState<{ run: PayrollRun; entry: PayrollEntry } | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const scopedEmployees = useMemo(
    () =>
      state.selectedProjectId === "ALL"
        ? state.employees
        : state.employees.filter((e) => e.projectId === state.selectedProjectId),
    [state.employees, state.selectedProjectId],
  );

  // Compute live payroll preview directly from real TimeLogs & Approved Paid Leaves
  const liveRows = useMemo(() => {
    return scopedEmployees.map((emp) => {
      const empLogs = state.timeLogs.filter(
        (l) =>
          l.employeeId === emp.id &&
          l.date >= periodStart &&
          l.date <= periodEnd,
      );
      const totalWorked =
        Math.round(empLogs.reduce((s, l) => s + l.workedHours, 0) * 100) / 100;
      const regularHours = Math.min(40, totalWorked);
      const overtimeHours = Math.max(0, Math.round((totalWorked - 40) * 100) / 100);

      // Approved PAID leave overlapping period (8h/day estimate)
      const paidLeaves = state.leaveRequests.filter(
        (lv) =>
          lv.employeeId === emp.id &&
          lv.status === "APPROVED" &&
          lv.payLabel === "PAID" &&
          lv.endDate >= periodStart &&
          lv.startDate <= periodEnd,
      );
      const paidLeaveHours = paidLeaves.length * 8;

      const rate = Math.max(1, Number(rateDrafts[emp.id] ?? emp.hourlyRateUsd) || emp.hourlyRateUsd);
      const bonusUsd = Math.max(0, Number(adjustments[emp.id]?.bonus ?? 0) || 0);
      const deductionsUsd = Math.max(0, Number(adjustments[emp.id]?.deductions ?? 0) || 0);

      const grossPayUsd =
        Math.round(
          ((regularHours + paidLeaveHours) * rate + overtimeHours * rate * 1.5 + bonusUsd) * 100,
        ) / 100;
      const netPayUsd = Math.max(0, Math.round((grossPayUsd - deductionsUsd) * 100) / 100);

      return {
        employeeId: emp.id,
        employeeName: emp.name,
        employeeNumber: emp.number,
        hourlyRateUsd: rate,
        savedRateUsd: emp.hourlyRateUsd,
        regularHours,
        overtimeHours,
        paidLeaveHours,
        bonusUsd,
        deductionsUsd,
        grossPayUsd,
        netPayUsd,
      };
    });
  }, [
    scopedEmployees,
    state.timeLogs,
    state.leaveRequests,
    periodStart,
    periodEnd,
    adjustments,
    rateDrafts,
  ]);

  const totalNetLive = liveRows.reduce((s, r) => s + r.netPayUsd, 0);
  const totalRegularLive = liveRows.reduce((s, r) => s + r.regularHours, 0);
  const totalOvertimeLive = liveRows.reduce((s, r) => s + r.overtimeHours, 0);
  const paidRunsCount = state.payrollRuns.filter((r) => r.status === "PAID").length;

  function handleSavePayrollRun() {
    if (liveRows.length === 0) return;
    createPayrollRun({
      periodStart,
      periodEnd,
      entries: liveRows.map((r) => ({
        employeeId: r.employeeId,
        employeeName: r.employeeName,
        employeeNumber: r.employeeNumber,
        hourlyRateUsd: r.hourlyRateUsd,
        regularHours: r.regularHours,
        overtimeHours: r.overtimeHours,
        paidLeaveHours: r.paidLeaveHours,
        bonusUsd: r.bonusUsd,
        deductionsUsd: r.deductionsUsd,
      })),
    });
    setSavedNotice(
      `Payroll run (${periodStart} → ${periodEnd}) saved as DRAFT. Review and Approve below.`,
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#114B5F]">Payroll Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Auto-calculated from real shift time logs (breaks excluded), 1.5× overtime, paid
            leaves, bonuses, and printable pay slips.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-[#DF6111] ring-1 ring-orange-200">
          <Wallet className="h-3.5 w-3.5" /> Admin Only
        </span>
      </div>

      {savedNotice && (
        <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-xs font-semibold text-orange-900">
          {savedNotice}
        </div>
      )}

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Current Period Net Pay</span>
            <DollarSign className="h-4 w-4 text-[#DF6111]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-[#DF6111]">
            ${totalNetLive.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
        </div>
        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Regular / Overtime Hrs</span>
            <Clock className="h-4 w-4 text-[#114B5F]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-[#114B5F]">
            {totalRegularLive.toFixed(2)}h{" "}
            <span className="text-sm font-semibold text-[#DF6111]">
              + {totalOvertimeLive.toFixed(2)}h OT
            </span>
          </div>
        </div>
        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Staff on Payroll</span>
            <Users className="h-4 w-4 text-[#114B5F]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{liveRows.length}</div>
        </div>
        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Completed Paid Runs</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-700">{paidRunsCount}</div>
        </div>
      </div>

      {/* Live Payroll Period Calculator */}
      <div className="space-y-4 rounded-2xl border border-orange-100 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#114B5F]">Create New Payroll Run</h2>
            <p className="text-xs text-slate-500">
              Select pay period dates, adjust hourly rates / bonuses / deductions, and save a run.
            </p>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <label className="text-xs font-semibold text-slate-600">
              From
              <input
                type="date"
                value={periodStart}
                onChange={(e) => setPeriodStart(e.target.value)}
                className="mt-1 block rounded-xl border border-slate-200 px-3 py-1.5 text-xs text-[#114B5F]"
              />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              To
              <input
                type="date"
                value={periodEnd}
                onChange={(e) => setPeriodEnd(e.target.value)}
                className="mt-1 block rounded-xl border border-slate-200 px-3 py-1.5 text-xs text-[#114B5F]"
              />
            </label>
            <button
              type="button"
              disabled={liveRows.length === 0}
              onClick={handleSavePayrollRun}
              className="rounded-xl bg-[#DF6111] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#c8550e] disabled:opacity-40"
            >
              + Save Payroll Run
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-100">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-[#FFFAF6] text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Employee</th>
                <th className="px-4 py-2.5">Rate ($/hr)</th>
                <th className="px-4 py-2.5">Reg / OT / Leave</th>
                <th className="px-4 py-2.5">Bonus ($)</th>
                <th className="px-4 py-2.5">Deductions ($)</th>
                <th className="px-4 py-2.5 text-right">Net Pay</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {liveRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-xs text-slate-400">
                    Add employees in Directory &amp; Crews to calculate payroll.
                  </td>
                </tr>
              ) : (
                liveRows.map((row) => (
                  <tr key={row.employeeId}>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#114B5F]">{row.employeeName}</div>
                      <div className="text-xs text-slate-400">{row.employeeNumber}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min={1}
                          value={rateDrafts[row.employeeId] ?? String(row.savedRateUsd)}
                          onChange={(e) =>
                            setRateDrafts((prev) => ({
                              ...prev,
                              [row.employeeId]: e.target.value,
                            }))
                          }
                          onBlur={() => {
                            const val = Number(rateDrafts[row.employeeId]);
                            if (val >= 1 && val !== row.savedRateUsd) {
                              updateEmployeeRate(row.employeeId, val);
                            }
                          }}
                          className="w-20 rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold text-[#114B5F]"
                        />
                        <span className="text-xs text-slate-400">/hr</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <div>
                        Reg: <strong>{row.regularHours.toFixed(2)}h</strong>
                        {row.overtimeHours > 0 && (
                          <span className="ml-1.5 text-[#DF6111]">
                            OT: {row.overtimeHours.toFixed(2)}h
                          </span>
                        )}
                      </div>
                      {row.paidLeaveHours > 0 && (
                        <div className="text-emerald-700">Paid Leave: {row.paidLeaveHours}h</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        min={0}
                        placeholder="0"
                        value={adjustments[row.employeeId]?.bonus ?? ""}
                        onChange={(e) =>
                          setAdjustments((prev) => ({
                            ...prev,
                            [row.employeeId]: {
                              bonus: e.target.value,
                              deductions: prev[row.employeeId]?.deductions ?? "",
                            },
                          }))
                        }
                        className="w-20 rounded-lg border border-slate-200 px-2 py-1 text-xs"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        min={0}
                        placeholder="0"
                        value={adjustments[row.employeeId]?.deductions ?? ""}
                        onChange={(e) =>
                          setAdjustments((prev) => ({
                            ...prev,
                            [row.employeeId]: {
                              bonus: prev[row.employeeId]?.bonus ?? "",
                              deductions: e.target.value,
                            },
                          }))
                        }
                        className="w-20 rounded-lg border border-slate-200 px-2 py-1 text-xs"
                      />
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-[#DF6111]">
                      ${row.netPayUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Saved Payroll Runs History */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-[#114B5F]">
          Payroll History &amp; Pay Slips ({state.payrollRuns.length})
        </h2>

        {state.payrollRuns.length === 0 ? (
          <div className="rounded-2xl border border-orange-100 bg-white p-8 text-center text-xs text-slate-500">
            No saved payroll runs yet. Click <strong>+ Save Payroll Run</strong> above to create
            your first payroll batch.
          </div>
        ) : (
          state.payrollRuns.map((run) => (
            <div
              key={run.id}
              className="space-y-3 rounded-2xl border border-orange-100 bg-white p-5 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-[#114B5F]">
                      Pay Period: {run.periodStart} → {run.periodEnd}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        run.status === "PAID"
                          ? "bg-emerald-50 text-emerald-700"
                          : run.status === "APPROVED"
                            ? "bg-blue-50 text-blue-700"
                            : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {run.status}
                      {run.paidAt ? ` (${run.paidAt})` : ""}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    {run.entries.length} staff • Total Hours: {run.totalHours.toFixed(2)}h • Gross:
                    ${run.totalGrossUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })} •{" "}
                    <strong className="text-[#DF6111]">
                      Net: ${run.totalNetUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </strong>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {run.status === "DRAFT" && (
                    <>
                      <button
                        type="button"
                        onClick={() => updatePayrollRunStatus(run.id, "APPROVED")}
                        className="rounded-xl bg-[#114B5F] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#0d3b4b]"
                      >
                        Approve Run
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePayrollRun(run.id)}
                        title="Delete draft"
                        aria-label="Delete draft payroll run"
                        className="rounded-xl border border-slate-200 p-1.5 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  )}
                  {run.status === "APPROVED" && (
                    <button
                      type="button"
                      onClick={() => updatePayrollRunStatus(run.id, "PAID")}
                      className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      Mark as Paid
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => downloadPayrollCsv(run)}
                    className="inline-flex items-center gap-1 rounded-xl border border-orange-200 bg-orange-50/70 px-3 py-1.5 text-xs font-bold text-[#DF6111] hover:bg-orange-100"
                  >
                    <Download className="h-3.5 w-3.5" /> CSV
                  </button>
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {run.entries.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-[#FFFAF6] px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-[#114B5F]">
                        {entry.employeeName}{" "}
                        <span className="font-normal text-slate-400">({entry.employeeNumber})</span>
                      </div>
                      <div className="text-slate-500">
                        {entry.regularHours}h reg
                        {entry.overtimeHours > 0 ? ` + ${entry.overtimeHours}h OT` : ""} •{" "}
                        <strong className="text-[#DF6111]">
                          ${entry.netPayUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </strong>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPaySlip({ run, entry })}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-orange-200 hover:text-[#DF6111]"
                    >
                      <FileText className="h-3 w-3" /> Pay Slip
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Printable Pay Slip Modal */}
      {paySlip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-orange-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#DF6111] font-serif text-lg font-extrabold text-white">
                  G
                </div>
                <div>
                  <div className="font-serif text-sm font-bold text-[#DF6111]">
                    BuildOps OS
                  </div>
                  <div className="text-[11px] text-slate-400">Official Employee Pay Stub</div>
                </div>
              </div>
              <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-[#DF6111]">
                {paySlip.run.status}
              </span>
            </div>

            <div className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Employee</span>
                <span className="font-bold text-[#114B5F]">
                  {paySlip.entry.employeeName} ({paySlip.entry.employeeNumber})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Pay Period</span>
                <span className="font-semibold text-slate-700">
                  {paySlip.run.periodStart} → {paySlip.run.periodEnd}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Hourly Rate</span>
                <span className="font-semibold text-slate-700">
                  ${paySlip.entry.hourlyRateUsd.toFixed(2)}/hr
                </span>
              </div>

              <div className="my-2 border-t border-slate-100 pt-2 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-600">
                    Regular Pay ({paySlip.entry.regularHours}h)
                  </span>
                  <span>
                    ${(paySlip.entry.regularHours * paySlip.entry.hourlyRateUsd).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">
                    Overtime Pay ({paySlip.entry.overtimeHours}h @ 1.5×)
                  </span>
                  <span>
                    ${(paySlip.entry.overtimeHours * paySlip.entry.hourlyRateUsd * 1.5).toFixed(2)}
                  </span>
                </div>
                {paySlip.entry.paidLeaveHours > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-600">
                      Paid Leave ({paySlip.entry.paidLeaveHours}h)
                    </span>
                    <span>
                      ${(paySlip.entry.paidLeaveHours * paySlip.entry.hourlyRateUsd).toFixed(2)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-600">Bonus</span>
                  <span>+${paySlip.entry.bonusUsd.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-red-600">
                  <span>Deductions</span>
                  <span>-${paySlip.entry.deductionsUsd.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex justify-between border-t border-orange-100 pt-3 text-base font-bold text-[#114B5F]">
                <span>Net Pay</span>
                <span className="text-[#DF6111]">${paySlip.entry.netPayUsd.toFixed(2)}</span>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2 print:hidden">
              <button
                type="button"
                onClick={() => setPaySlip(null)}
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#DF6111] px-4 py-2 text-xs font-bold text-white hover:bg-[#c8550e]"
              >
                <Printer className="h-3.5 w-3.5" /> Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
