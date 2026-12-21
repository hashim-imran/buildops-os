"use client";

import { useState } from "react";
import { CalendarClock, Check, RefreshCw, X } from "lucide-react";
import { useSitePulse, type LeaveRequest } from "@/lib/sitepulse-store";

const STATUSES: ("PENDING" | "APPROVED" | "REJECTED" | "ALL")[] = [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "ALL",
];

export default function LeavePage() {
  const { state, decideLeave } = useSitePulse();
  const [statusFilter, setStatusFilter] = useState<(typeof STATUSES)[number]>("PENDING");
  const [empFilter, setEmpFilter] = useState("");
  const [activeReject, setActiveReject] = useState<LeaveRequest | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);

  const visible = state.leaveRequests.filter((lv) => {
    if (statusFilter !== "ALL" && lv.status !== statusFilter) return false;
    if (empFilter && lv.employeeId !== empFilter) return false;
    return true;
  });

  function submitReject() {
    if (!activeReject || !rejectReason.trim()) return;
    decideLeave(activeReject.id, "REJECTED", rejectReason.trim());
    setActiveReject(null);
    setRejectReason("");
  }

  return (
    <div className="space-y-6" data-refresh={refreshTick}>
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Leave Requests</h1>
        <p className="text-sm text-slate-500">
          Review employee time-off requests. Rejections require a recorded reason.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {STATUSES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                statusFilter === s
                  ? "bg-zinc-900 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-end gap-2">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-slate-500">Employee</span>
            <select
              value={empFilter}
              onChange={(e) => setEmpFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800"
            >
              <option value="">All employees</option>
              {state.employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name} ({e.number})
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => setRefreshTick((t) => t + 1)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
          <CalendarClock className="h-8 w-8 text-slate-300" />
          <div className="text-sm font-semibold text-slate-800">No leave requests</div>
          <p className="text-xs text-slate-500">No requests match this filter.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((lv) => (
            <div
              key={lv.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">{lv.employeeName}</span>
                  <span className="text-xs text-slate-400">{lv.employeeNumber}</span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                    {lv.type} • {lv.payLabel}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      lv.status === "APPROVED"
                        ? "bg-orange-50 text-orange-700"
                        : lv.status === "REJECTED"
                          ? "bg-rose-50 text-rose-700"
                          : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {lv.status}
                  </span>
                </div>
                <div className="mt-1 text-xs text-slate-600">
                  {lv.startDate} to {lv.endDate} — {lv.reason}
                </div>
                {lv.reviewerNote && (
                  <div className="mt-1 text-xs text-slate-500">
                    Reviewer note: {lv.reviewerNote}
                  </div>
                )}
              </div>

              {lv.status === "PENDING" && state.roleMode !== "OPERATOR" && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => decideLeave(lv.id, "APPROVED", "Approved by reviewer")}
                    className="inline-flex items-center gap-1 rounded-xl bg-orange-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-orange-700"
                  >
                    <Check className="h-3.5 w-3.5" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveReject(lv);
                      setRejectReason("");
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <X className="h-3.5 w-3.5" /> Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {activeReject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <h2 className="text-base font-bold text-slate-900">
              Reject Leave — {activeReject.employeeName}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Enter a clear reason for rejecting this request (required).
            </p>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g., Critical concrete pour scheduled on these dates"
              className="mt-3 w-full rounded-xl border border-slate-200 p-2.5 text-sm focus:border-orange-500 focus:outline-none"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setActiveReject(null)}
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!rejectReason.trim()}
                onClick={submitReject}
                className="rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-40"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
