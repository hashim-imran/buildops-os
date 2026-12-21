"use client";

import React, { useMemo, useState } from "react";
import { CheckSquare, ClipboardCheck, Plus, Send } from "lucide-react";
import { useSitePulse, type ChecklistTemplate } from "@/lib/sitepulse-store";

export default function FormsAndChecklistsPage() {
  const { state, addChecklistTemplate, submitForm } = useSitePulse();
  const [tab, setTab] = useState<"CHECKLISTS" | "SUBMISSIONS">("CHECKLISTS");

  // New Template form
  const [tplTitle, setTplTitle] = useState("");
  const [tplCategory, setTplCategory] = useState("SAFETY");
  const [tplItemsText, setTplItemsText] = useState(
    "Hard hats & PPE verified\nScaffolding & guardrails locked\nFire extinguisher accessible",
  );

  // Active filling modal/panel
  const [activeTemplate, setActiveTemplate] = useState<ChecklistTemplate | null>(null);
  const [checkedMap, setCheckedMap] = useState<Record<number, boolean>>({});
  const [submittedBy, setSubmittedBy] = useState("Site Supervisor");
  const [notes, setNotes] = useState("");

  const submissions = useMemo(
    () =>
      state.selectedProjectId === "ALL"
        ? state.formSubmissions
        : state.formSubmissions.filter((s) => s.projectId === state.selectedProjectId),
    [state.formSubmissions, state.selectedProjectId],
  );

  function handleCreateTemplate(e: React.FormEvent) {
    e.preventDefault();
    if (!tplTitle.trim()) return;
    const items = tplItemsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    if (items.length === 0) return;
    addChecklistTemplate({
      title: tplTitle.trim(),
      category: tplCategory,
      items,
    });
    setTplTitle("");
  }

  function handleSubmitChecklist(e: React.FormEvent) {
    e.preventDefault();
    if (!activeTemplate) return;
    const totalCount = activeTemplate.items.length;
    const checkedCount = activeTemplate.items.filter((_, idx) => checkedMap[idx]).length;
    const projectId =
      state.selectedProjectId !== "ALL"
        ? state.selectedProjectId
        : (state.projects[0]?.id ?? "");

    submitForm({
      projectId,
      templateId: activeTemplate.id,
      templateTitle: activeTemplate.title,
      submittedBy: submittedBy.trim() || "Site Supervisor",
      status: checkedCount === totalCount ? "PASSED" : "ISSUES_FOUND",
      checkedCount,
      totalCount,
      notes: notes.trim(),
    });
    setActiveTemplate(null);
    setCheckedMap({});
    setNotes("");
    setTab("SUBMISSIONS");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Forms, Checklists &amp; Submissions
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create safety &amp; quality checklists, fill them on site, and review submission
            history.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("CHECKLISTS")}
            className={`rounded-xl px-4 py-2 text-xs font-bold ${
              tab === "CHECKLISTS"
                ? "bg-[#DF6111] text-white"
                : "border border-slate-200 bg-white text-slate-600"
            }`}
          >
            Forms &amp; Checklists ({state.checklistTemplates.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("SUBMISSIONS")}
            className={`rounded-xl px-4 py-2 text-xs font-bold ${
              tab === "SUBMISSIONS"
                ? "bg-[#DF6111] text-white"
                : "border border-slate-200 bg-white text-slate-600"
            }`}
          >
            Form Submissions ({submissions.length})
          </button>
        </div>
      </div>

      {tab === "CHECKLISTS" && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Create Template */}
          <form
            onSubmit={handleCreateTemplate}
            className="space-y-3 rounded-2xl border border-orange-100 bg-white p-5 shadow-xs lg:col-span-5"
          >
            <h2 className="text-base font-bold text-slate-900">Create Checklist Template</h2>
            <input
              type="text"
              required
              placeholder="Checklist title (e.g. Morning Safety Walk)"
              value={tplTitle}
              onChange={(e) => setTplTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#DF6111] focus:outline-none"
            />
            <select
              value={tplCategory}
              onChange={(e) => setTplCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#DF6111] focus:outline-none"
            >
              <option value="SAFETY">Safety</option>
              <option value="QUALITY">Quality Control</option>
              <option value="EQUIPMENT">Equipment</option>
              <option value="CLOSEOUT">Floor Closeout</option>
            </select>
            <div>
              <label className="text-xs font-semibold text-slate-500">
                Checklist Items (one per line)
              </label>
              <textarea
                rows={4}
                value={tplItemsText}
                onChange={(e) => setTplItemsText(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#DF6111] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#DF6111] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#c8550e]"
            >
              <Plus className="h-4 w-4" /> Save Checklist Template
            </button>
          </form>

          {/* Existing Templates or Active Fill Panel */}
          <div className="space-y-4 lg:col-span-7">
            {activeTemplate ? (
              <form
                onSubmit={handleSubmitChecklist}
                className="space-y-4 rounded-2xl border-2 border-[#DF6111]/40 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold uppercase text-[#DF6111]">
                      Filling Checklist
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">{activeTemplate.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTemplate(null)}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-900"
                  >
                    Cancel
                  </button>
                </div>

                <div className="space-y-2">
                  {activeTemplate.items.map((item, idx) => (
                    <label
                      key={idx}
                      className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm hover:bg-orange-50/40"
                    >
                      <input
                        type="checkbox"
                        checked={!!checkedMap[idx]}
                        onChange={(e) =>
                          setCheckedMap((prev) => ({ ...prev, [idx]: e.target.checked }))
                        }
                        className="h-4 w-4 accent-[#DF6111]"
                      />
                      <span className="text-slate-800">{item}</span>
                    </label>
                  ))}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Submitted by"
                    value={submittedBy}
                    onChange={(e) => setSubmittedBy(e.target.value)}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Notes or corrective action"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#DF6111] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#c8550e]"
                >
                  <Send className="h-4 w-4" /> Submit Completed Form
                </button>
              </form>
            ) : state.checklistTemplates.length === 0 ? (
              <div className="rounded-2xl border border-orange-100 bg-white p-10 text-center text-sm text-slate-500">
                <ClipboardCheck className="mx-auto mb-2 h-8 w-8 text-orange-300" />
                No checklists yet. Create your first safety or quality checklist on the left.
              </div>
            ) : (
              state.checklistTemplates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-orange-100 bg-white p-5 shadow-xs"
                >
                  <div>
                    <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-[#DF6111]">
                      {tpl.category}
                    </span>
                    <h3 className="mt-1.5 font-bold text-slate-900">{tpl.title}</h3>
                    <p className="mt-0.5 text-xs text-slate-500">{tpl.items.length} check items</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTemplate(tpl);
                      setCheckedMap({});
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#DF6111] px-4 py-2 text-xs font-bold text-white hover:bg-[#c8550e]"
                  >
                    <CheckSquare className="h-3.5 w-3.5" /> Fill &amp; Submit
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === "SUBMISSIONS" && (
        <div className="space-y-3">
          {submissions.length === 0 ? (
            <div className="rounded-2xl border border-orange-100 bg-white p-10 text-center text-sm text-slate-500">
              No form submissions recorded yet. Fill out a checklist to log your first submission.
            </div>
          ) : (
            submissions.map((sub) => (
              <div
                key={sub.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-orange-100 bg-white p-4 shadow-xs"
              >
                <div>
                  <div className="font-bold text-slate-900">{sub.templateTitle}</div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    Submitted by {sub.submittedBy} • {sub.submittedAt} • Checked {sub.checkedCount}/
                    {sub.totalCount}
                  </div>
                  {sub.notes && <p className="mt-1 text-xs text-slate-600">{sub.notes}</p>}
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    sub.status === "PASSED"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {sub.status === "PASSED" ? "PASSED" : "ISSUES FOUND"}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
