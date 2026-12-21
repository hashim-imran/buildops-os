"use client";

import { useState } from "react";
import { CheckCircle2, Plus, ShieldCheck, XCircle } from "lucide-react";
import { useSitePulse } from "@/lib/sitepulse-store";

export default function CompliancePage() {
  const { state, addPermit, updateInspectionStatus } = useSitePulse();
  const pid = state.selectedProjectId;
  const permits =
    pid === "ALL" ? state.permits : state.permits.filter((p) => p.projectId === pid);
  const inspections =
    pid === "ALL" ? state.inspections : state.inspections.filter((i) => i.projectId === pid);

  const [permitNum, setPermitNum] = useState("");
  const [permitType, setPermitType] = useState("");
  const [authority, setAuthority] = useState("Municipal Building Dept");

  function handleAddPermit(e: React.FormEvent) {
    e.preventDefault();
    if (!permitNum.trim() || !permitType.trim()) return;
    addPermit({
      projectId: pid === "ALL" ? (state.projects[0]?.id ?? "proj-1") : pid,
      number: permitNum.trim(),
      type: permitType.trim(),
      authority: authority.trim() || "Municipal Authority",
      expiryDate: "2027-06-30",
      status: "ACTIVE",
    });
    setPermitNum("");
    setPermitType("");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Permits & Inspections</h1>
        <p className="text-sm text-slate-500">
          Project-scoped permit registry and scheduled inspection outcomes.
        </p>
      </div>

      <form
        onSubmit={handleAddPermit}
        className="grid grid-cols-1 gap-2.5 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-4"
      >
        <input
          value={permitNum}
          onChange={(e) => setPermitNum(e.target.value)}
          placeholder="Permit # (e.g., PRM-2026-990)"
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <input
          value={permitType}
          onChange={(e) => setPermitType(e.target.value)}
          placeholder="Permit type (e.g., Electrical)"
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <input
          value={authority}
          onChange={(e) => setAuthority(e.target.value)}
          placeholder="Issuing authority"
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-orange-600 px-3 py-2 text-sm font-semibold text-white hover:bg-orange-700"
        >
          <Plus className="h-4 w-4" /> Add Permit
        </button>
      </form>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-orange-600" />
            <h2 className="text-base font-bold text-slate-900">Permits ({permits.length})</h2>
          </div>
          <div className="space-y-2.5">
            {permits.map((p) => (
              <div key={p.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900">{p.type}</span>
                  <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-orange-700">
                    {p.status}
                  </span>
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  {p.number} • {p.authority} • Expires {p.expiryDate}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 text-base font-bold text-slate-900">
            Inspections ({inspections.length})
          </h2>
          <div className="space-y-2.5">
            {inspections.map((ins) => (
              <div key={ins.id} className="rounded-xl border border-slate-100 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900">{ins.title}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      ins.status === "PASSED"
                        ? "bg-orange-50 text-orange-700"
                        : ins.status === "FAILED"
                          ? "bg-rose-50 text-rose-700"
                          : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {ins.status}
                  </span>
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  {ins.scheduledDate} • Inspector: {ins.inspector}
                </div>
                {ins.outcomeNote && (
                  <div className="mt-1 text-xs text-slate-600">{ins.outcomeNote}</div>
                )}
                {ins.status === "SCHEDULED" && (
                  <div className="mt-2.5 flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateInspectionStatus(ins.id, "PASSED", "Inspection passed on site.")
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-orange-600 px-2.5 py-1 text-xs font-semibold text-white"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Mark Passed
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateInspectionStatus(
                          ins.id,
                          "FAILED",
                          "Deficiency noted — corrective task required.",
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Mark Failed
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
