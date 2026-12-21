"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Plus } from "lucide-react";
import { useSitePulse, type Incident } from "@/lib/sitepulse-store";

export default function EvidencePage() {
  const { state, addIncident, updateIncidentStatus } = useSitePulse();
  const pid = state.selectedProjectId;
  const incidents =
    pid === "ALL" ? state.incidents : state.incidents.filter((i) => i.projectId === pid);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Incident["category"]>("SAFETY");
  const [severity, setSeverity] = useState<Incident["severity"]>("HIGH");

  function handleReport(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    addIncident({
      projectId: pid === "ALL" ? (state.projects[0]?.id ?? "proj-1") : pid,
      title: title.trim(),
      category,
      severity,
      status: "OPEN",
      reportedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
      reportedBy: "Field Supervisor",
    });
    setTitle("");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Incidents & Field Evidence</h1>
        <p className="text-sm text-slate-500">
          Report safety/equipment incidents and track resolution status.
        </p>
      </div>

      <form
        onSubmit={handleReport}
        className="grid grid-cols-1 gap-2.5 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-5"
      >
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Incident description..."
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm sm:col-span-2"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as Incident["category"])}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        >
          <option value="SAFETY">Safety</option>
          <option value="EQUIPMENT">Equipment</option>
          <option value="QUALITY">Quality</option>
          <option value="DELAY">Delay</option>
        </select>
        <select
          value={severity}
          onChange={(e) => setSeverity(e.target.value as Incident["severity"])}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        >
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
        </select>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2 text-sm font-semibold text-white hover:bg-rose-700"
        >
          <Plus className="h-4 w-4" /> Report
        </button>
      </form>

      <div className="space-y-2.5">
        {incidents.map((inc) => (
          <div
            key={inc.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle
                className={`mt-0.5 h-5 w-5 ${
                  inc.severity === "HIGH" ? "text-rose-500" : "text-amber-500"
                }`}
              />
              <div>
                <div className="text-sm font-bold text-slate-900">{inc.title}</div>
                <div className="mt-0.5 text-xs text-slate-500">
                  {inc.category} • {inc.severity} • Reported {inc.reportedAt} by {inc.reportedBy}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  inc.status === "RESOLVED"
                    ? "bg-orange-50 text-orange-700"
                    : "bg-rose-50 text-rose-700"
                }`}
              >
                {inc.status}
              </span>
              {inc.status !== "RESOLVED" && (
                <button
                  type="button"
                  onClick={() => updateIncidentStatus(inc.id, "RESOLVED")}
                  className="inline-flex items-center gap-1 rounded-lg bg-orange-600 px-2.5 py-1 text-xs font-semibold text-white"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Resolve
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
