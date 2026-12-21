"use client";

import React, { useMemo, useState } from "react";
import { ExternalLink, FileText, FolderOpen, Plus, Search, Trash2 } from "lucide-react";
import { useSitePulse, type SiteDocument } from "@/lib/sitepulse-store";

export default function DocumentsPage() {
  const { state, addDocument, deleteDocument } = useSitePulse();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<SiteDocument["category"]>("BLUEPRINT");
  const [version, setVersion] = useState("v1.0");
  const [uploadedBy, setUploadedBy] = useState("Site Engineer");
  const [fileUrl, setFileUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState<"ALL" | SiteDocument["category"]>("ALL");

  const docs = useMemo(() => {
    const scoped =
      state.selectedProjectId === "ALL"
        ? state.documents
        : state.documents.filter((d) => d.projectId === state.selectedProjectId);
    return scoped.filter((d) => {
      if (catFilter !== "ALL" && d.category !== catFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          d.title.toLowerCase().includes(q) ||
          d.uploadedBy.toLowerCase().includes(q) ||
          d.notes.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [state.documents, state.selectedProjectId, catFilter, search]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const projectId =
      state.selectedProjectId !== "ALL"
        ? state.selectedProjectId
        : (state.projects[0]?.id ?? "");
    addDocument({
      projectId,
      title: title.trim(),
      category,
      version: version.trim() || "v1.0",
      uploadedBy: uploadedBy.trim() || "Admin",
      fileUrl: fileUrl.trim(),
      notes: notes.trim(),
    });
    setTitle("");
    setFileUrl("");
    setNotes("");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Site Documents</h1>
        <p className="mt-1 text-sm text-slate-500">
          Central vault for blueprints, structural drawings, permits, contracts, and safety manuals.
        </p>
      </div>

      {/* Add Document Form */}
      <form
        onSubmit={handleSubmit}
        className="grid gap-3 rounded-2xl border border-orange-100 bg-white p-5 shadow-xs sm:grid-cols-2 lg:grid-cols-6"
      >
        <input
          type="text"
          required
          placeholder="Document title (e.g. Tower A Floor 4 Blueprint)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#DF6111] focus:outline-none lg:col-span-2"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as SiteDocument["category"])}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#DF6111] focus:outline-none"
        >
          <option value="BLUEPRINT">Blueprint</option>
          <option value="PERMIT">Permit</option>
          <option value="CONTRACT">Contract</option>
          <option value="SAFETY">Safety</option>
          <option value="PHOTO">Site Photo</option>
        </select>
        <input
          type="text"
          placeholder="Version (v1.0)"
          value={version}
          onChange={(e) => setVersion(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#DF6111] focus:outline-none"
        />
        <input
          type="text"
          placeholder="Uploaded by"
          value={uploadedBy}
          onChange={(e) => setUploadedBy(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#DF6111] focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#DF6111] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#c8550e]"
        >
          <Plus className="h-4 w-4" /> Add Doc
        </button>
        <input
          type="url"
          placeholder="Optional link (Drive / PDF URL)"
          value={fileUrl}
          onChange={(e) => setFileUrl(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs focus:border-[#DF6111] focus:outline-none lg:col-span-3"
        />
        <input
          type="text"
          placeholder="Notes (revision details, architect sign-off)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs focus:border-[#DF6111] focus:outline-none lg:col-span-3"
        />
      </form>

      {/* Search & Category Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(["ALL", "BLUEPRINT", "PERMIT", "CONTRACT", "SAFETY", "PHOTO"] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(cat)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                catFilter === cat
                  ? "bg-[#DF6111] text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-orange-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search documents..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs focus:border-[#DF6111] focus:outline-none"
          />
        </div>
      </div>

      {/* Document Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {docs.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-orange-100 bg-white p-10 text-center text-sm text-slate-500">
            <FolderOpen className="mx-auto mb-2 h-8 w-8 text-orange-300" />
            No documents uploaded yet. Add your first blueprint or site document above.
          </div>
        ) : (
          docs.map((doc) => (
            <div
              key={doc.id}
              className="flex flex-col justify-between rounded-2xl border border-orange-100 bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-[#DF6111]">
                    <FileText className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-[#DF6111]">
                    {doc.category} • {doc.version}
                  </span>
                </div>
                <h3 className="mt-3 font-bold text-slate-900">{doc.title}</h3>
                {doc.notes && <p className="mt-1 text-xs text-slate-500">{doc.notes}</p>}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span>
                  {doc.uploadedBy} • {doc.uploadedAt}
                </span>
                <div className="flex items-center gap-1.5">
                  {doc.fileUrl && (
                    <a
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg p-1.5 text-[#DF6111] hover:bg-orange-50"
                      title="Open file link"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteDocument(doc.id)}
                    aria-label="Delete document"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
