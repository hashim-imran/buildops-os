"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Award, Bell, CalendarClock, ShieldCheck } from "lucide-react";
import { useSitePulse } from "@/lib/sitepulse-store";

type AlertItem = {
  id: string;
  category: "INCIDENT" | "LEAVE" | "CERTIFICATION" | "INSPECTION";
  severity: "HIGH" | "MEDIUM" | "INFO";
  title: string;
  detail: string;
  href: string;
};

export default function NotificationsPage() {
  const { state } = useSitePulse();
  const [filter, setFilter] = useState<"ALL" | AlertItem["category"]>("ALL");

  const alerts = useMemo<AlertItem[]>(() => {
    const list: AlertItem[] = [];

    for (const inc of state.incidents) {
      if (inc.status !== "RESOLVED") {
        list.push({
          id: `inc-${inc.id}`,
          category: "INCIDENT",
          severity: inc.severity === "HIGH" ? "HIGH" : "MEDIUM",
          title: `Open ${inc.category} Incident: ${inc.title}`,
          detail: `Reported by ${inc.reportedBy} at ${inc.reportedAt} • Status: ${inc.status}`,
          href: "/dashboard/evidence",
        });
      }
    }

    for (const leave of state.leaveRequests) {
      if (leave.status === "PENDING") {
        list.push({
          id: `leave-${leave.id}`,
          category: "LEAVE",
          severity: "MEDIUM",
          title: `Pending Leave Request: ${leave.employeeName}`,
          detail: `${leave.type} (${leave.startDate} → ${leave.endDate}) • ${leave.reason}`,
          href: "/dashboard/leave",
        });
      }
    }

    for (const cert of state.certifications) {
      if (cert.status === "PENDING") {
        list.push({
          id: `cert-${cert.id}`,
          category: "CERTIFICATION",
          severity: "MEDIUM",
          title: `Certification Pending Approval: ${cert.employeeName}`,
          detail: `${cert.typeName} (${cert.certNumber}) • Expires: ${cert.expiryDate ?? "N/A"}`,
          href: "/dashboard/certifications",
        });
      }
    }

    for (const insp of state.inspections) {
      if (insp.status === "SCHEDULED") {
        list.push({
          id: `insp-${insp.id}`,
          category: "INSPECTION",
          severity: "INFO",
          title: `Upcoming Inspection: ${insp.title}`,
          detail: `Scheduled for ${insp.scheduledDate} • Inspector: ${insp.inspector}`,
          href: "/dashboard/compliance",
        });
      }
    }

    return list;
  }, [state.incidents, state.leaveRequests, state.certifications, state.inspections]);

  const filtered = filter === "ALL" ? alerts : alerts.filter((a) => a.category === filter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Notifications Center</h1>
        <p className="mt-1 text-sm text-slate-500">
          Real-time operational alerts for open incidents, pending leaves, certifications, and
          upcoming inspections.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(["ALL", "INCIDENT", "LEAVE", "CERTIFICATION", "INSPECTION"] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              filter === cat
                ? "bg-[#DF6111] text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:border-orange-200 hover:text-[#DF6111]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-orange-100 bg-white p-10 text-center text-sm text-slate-500">
            <Bell className="mx-auto mb-2 h-8 w-8 text-orange-300" />
            All caught up! No active alerts in this category.
          </div>
        ) : (
          filtered.map((a) => {
            const Icon =
              a.category === "INCIDENT"
                ? AlertTriangle
                : a.category === "LEAVE"
                  ? CalendarClock
                  : a.category === "CERTIFICATION"
                    ? Award
                    : ShieldCheck;

            return (
              <Link
                key={a.id}
                href={a.href}
                className="flex items-start justify-between gap-4 rounded-2xl border border-orange-100 bg-white p-4 shadow-xs transition hover:border-[#DF6111]/40 hover:shadow-md"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      a.severity === "HIGH"
                        ? "bg-red-50 text-red-600"
                        : a.severity === "MEDIUM"
                          ? "bg-orange-50 text-[#DF6111]"
                          : "bg-teal-50 text-[#114B5F]"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900">{a.title}</div>
                    <div className="mt-0.5 text-xs text-slate-500">{a.detail}</div>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-orange-50 px-2.5 py-1 text-[11px] font-bold text-[#DF6111]">
                  View →
                </span>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
