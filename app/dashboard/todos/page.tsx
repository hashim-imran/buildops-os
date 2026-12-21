"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, Circle, Plus, Trash2 } from "lucide-react";
import { useSitePulse, type TodoItem } from "@/lib/sitepulse-store";

export default function TodosPage() {
  const { state, addTodo, toggleTodo, deleteTodo } = useSitePulse();
  const [title, setTitle] = useState("");
  const [assignee, setAssignee] = useState("Site Supervisor");
  const [priority, setPriority] = useState<TodoItem["priority"]>("MEDIUM");
  const [dueDate, setDueDate] = useState("2026-12-08");
  const [filter, setFilter] = useState<"ALL" | "OPEN" | "DONE">("ALL");

  const todos = useMemo(() => {
    const scoped =
      state.selectedProjectId === "ALL"
        ? state.todos
        : state.todos.filter((t) => t.projectId === state.selectedProjectId);
    if (filter === "OPEN") return scoped.filter((t) => !t.completed);
    if (filter === "DONE") return scoped.filter((t) => t.completed);
    return scoped;
  }, [state.todos, state.selectedProjectId, filter]);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const projectId =
      state.selectedProjectId !== "ALL"
        ? state.selectedProjectId
        : (state.projects[0]?.id ?? "");
    addTodo({
      projectId,
      title: title.trim(),
      assignee: assignee.trim() || "Site Team",
      priority,
      dueDate,
    });
    setTitle("");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">To-Do&apos;s</h1>
        <p className="mt-1 text-sm text-slate-500">
          Quick field checklists and action items — synced in real time across your workspace.
        </p>
      </div>

      {/* Add To-Do Form */}
      <form
        onSubmit={handleAdd}
        className="grid gap-3 rounded-2xl border border-orange-100 bg-white p-5 shadow-xs sm:grid-cols-2 lg:grid-cols-6"
      >
        <input
          type="text"
          required
          placeholder="Add a site to-do (e.g. Verify Floor 3 safety railings)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#DF6111] focus:outline-none lg:col-span-2"
        />
        <input
          type="text"
          placeholder="Assignee"
          value={assignee}
          onChange={(e) => setAssignee(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#DF6111] focus:outline-none"
        />
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as TodoItem["priority"])}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#DF6111] focus:outline-none"
        >
          <option value="HIGH">High Priority</option>
          <option value="MEDIUM">Medium Priority</option>
          <option value="LOW">Low Priority</option>
        </select>
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#DF6111] focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#DF6111] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#c8550e]"
        >
          <Plus className="h-4 w-4" /> Add To-Do
        </button>
      </form>

      {/* Filter Pills */}
      <div className="flex gap-2">
        {(["ALL", "OPEN", "DONE"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold ${
              filter === f
                ? "bg-[#DF6111] text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:border-orange-200"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="space-y-2.5">
        {todos.length === 0 ? (
          <div className="rounded-2xl border border-orange-100 bg-white p-10 text-center text-sm text-slate-500">
            No to-do items yet. Add one above to track field follow-ups.
          </div>
        ) : (
          todos.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-orange-100 bg-white p-4 shadow-xs"
            >
              <button
                type="button"
                onClick={() => toggleTodo(item.id)}
                className="flex min-w-0 flex-1 items-center gap-3 text-left"
              >
                {item.completed ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                ) : (
                  <Circle className="h-5 w-5 shrink-0 text-slate-300" />
                )}
                <div className="min-w-0">
                  <div
                    className={`truncate font-semibold ${
                      item.completed ? "text-slate-400 line-through" : "text-slate-900"
                    }`}
                  >
                    {item.title}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    Assigned to {item.assignee} • Due {item.dueDate}
                  </div>
                </div>
              </button>

              <div className="flex shrink-0 items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    item.priority === "HIGH"
                      ? "bg-red-50 text-red-600"
                      : item.priority === "MEDIUM"
                        ? "bg-orange-50 text-[#DF6111]"
                        : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {item.priority}
                </span>
                <button
                  type="button"
                  onClick={() => deleteTodo(item.id)}
                  aria-label="Delete to-do"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
