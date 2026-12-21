"use client";

import { useState } from "react";
import { Archive, Award, Check, Plus } from "lucide-react";
import { useSitePulse } from "@/lib/sitepulse-store";

function expiryBucket(expiryDate: string | null): "NO_EXPIRY" | "EXPIRED" | "SOON" | "CURRENT" {
  if (!expiryDate) return "NO_EXPIRY";
  const diffDays = Math.ceil(
    (new Date(expiryDate).getTime() - new Date("2026-12-03").getTime()) / (1000 * 60 * 60 * 24),
  );
  if (diffDays < 0) return "EXPIRED";
  if (diffDays <= 30) return "SOON";
  return "CURRENT";
}

export default function CertificationsPage() {
  const { state, decideCertification, addCertification } = useSitePulse();
  const [empId, setEmpId] = useState(state.employees[0]?.id ?? "emp-1");
  const [typeName, setTypeName] = useState("");
  const [certNumber, setCertNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("2027-06-30");

  const active = state.certifications.filter((c) => c.status !== "ARCHIVED");
  const pendingCount = active.filter((c) => c.status === "PENDING").length;
  const expiredCount = active.filter((c) => expiryBucket(c.expiryDate) === "EXPIRED").length;
  const soonCount = active.filter((c) => expiryBucket(c.expiryDate) === "SOON").length;
  const currentCount = active.filter((c) => expiryBucket(c.expiryDate) === "CURRENT").length;

  function handleAssign(e: React.FormEvent) {
    e.preventDefault();
    if (!typeName.trim()) return;
    const emp = state.employees.find((x) => x.id === empId) ?? state.employees[0];
    addCertification({
      employeeId: emp.id,
      employeeName: emp.name,
      typeName: typeName.trim(),
      certNumber: certNumber.trim() || "PENDING-ID",
      expiryDate: expiryDate || null,
      status: "PENDING",
    });
    setTypeName("");
    setCertNumber("");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Certifications & Readiness</h1>
        <p className="text-sm text-slate-500">
          Track employee credentials, 30-day expiry warnings, and approval status.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Pending Review</div>
          <div className="mt-1 text-2xl font-bold text-amber-600">{pendingCount}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Current</div>
          <div className="mt-1 text-2xl font-bold text-orange-600">{currentCount}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Expiring in 30d</div>
          <div className="mt-1 text-2xl font-bold text-amber-600">{soonCount}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Expired</div>
          <div className="mt-1 text-2xl font-bold text-rose-600">{expiredCount}</div>
        </div>
      </div>

      <form
        onSubmit={handleAssign}
        className="grid grid-cols-1 gap-2.5 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-5"
      >
        <select
          value={empId}
          onChange={(e) => setEmpId(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        >
          {state.employees.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name}
            </option>
          ))}
        </select>
        <input
          value={typeName}
          onChange={(e) => setTypeName(e.target.value)}
          placeholder="Certification type (e.g., WHMIS)"
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <input
          value={certNumber}
          onChange={(e) => setCertNumber(e.target.value)}
          placeholder="Certificate #"
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <input
          type="date"
          value={expiryDate}
          onChange={(e) => setExpiryDate(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-orange-600 px-3 py-2 text-sm font-semibold text-white hover:bg-orange-700"
        >
          <Plus className="h-4 w-4" /> Assign
        </button>
      </form>

      <div className="space-y-2.5">
        {state.certifications.map((c) => {
          const bucket = expiryBucket(c.expiryDate);
          return (
            <div
              key={c.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4"
            >
              <div className="flex items-start gap-3">
                <Award className="mt-0.5 h-5 w-5 text-orange-600" />
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    {c.employeeName} — {c.typeName}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span>#{c.certNumber}</span>
                    <span>• Status: {c.status}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-semibold ${
                        bucket === "EXPIRED"
                          ? "bg-rose-50 text-rose-700"
                          : bucket === "SOON"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-orange-50 text-orange-700"
                      }`}
                    >
                      {bucket === "NO_EXPIRY" ? "No expiry" : `${bucket} (${c.expiryDate})`}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                {c.status === "PENDING" && (
                  <button
                    type="button"
                    onClick={() => decideCertification(c.id, "APPROVED")}
                    className="inline-flex items-center gap-1 rounded-lg bg-orange-600 px-2.5 py-1.5 text-xs font-semibold text-white"
                  >
                    <Check className="h-3.5 w-3.5" /> Approve
                  </button>
                )}
                {c.status !== "ARCHIVED" && (
                  <button
                    type="button"
                    onClick={() => decideCertification(c.id, "ARCHIVED")}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600"
                  >
                    <Archive className="h-3.5 w-3.5" /> Archive
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
