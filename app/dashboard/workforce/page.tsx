"use client";

import { useState } from "react";
import { ArrowRightLeft, Plus, Search, Trash2 } from "lucide-react";
import { useSitePulse, type Employee } from "@/lib/sitepulse-store";

export default function WorkforcePage() {
  const { state, addEmployee, deleteEmployee, transferEmployeeProject } = useSitePulse();
  const canManage = state.roleMode === "ADMIN" || state.roleMode === "MANAGER";

  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("Site Technician");
  const [crew, setCrew] = useState("Alpha Framing Crew");

  const [shiftTarget, setShiftTarget] = useState<Employee | null>(null);
  const [shiftProjectId, setShiftProjectId] = useState("");
  const [shiftNotice, setShiftNotice] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Employee | null>(null);

  const projectNameOf = (projectId: string) => {
    const p = state.projects.find((x) => x.id === projectId);
    return p ? `${p.code} — ${p.name}` : "Unassigned Project";
  };

  const filtered = state.employees.filter((e) => {
    if (state.selectedProjectId !== "ALL" && e.projectId !== state.selectedProjectId)
      return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      e.name.toLowerCase().includes(q) ||
      e.number.toLowerCase().includes(q) ||
      e.crew.toLowerCase().includes(q)
    );
  });

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    addEmployee({
      number: `SP-${100 + state.employees.length + 1}`,
      name: name.trim(),
      role: role.trim() || "Worker",
      crew: crew.trim() || "Unassigned",
      projectId:
        state.selectedProjectId === "ALL"
          ? (state.projects[0]?.id ?? "")
          : state.selectedProjectId,
      status: "ACTIVE",
      hourlyRateUsd: 40,
    });
    setName("");
  }

  function handleShiftConfirm() {
    if (!shiftTarget || !shiftProjectId) return;
    transferEmployeeProject(shiftTarget.id, shiftProjectId);
    setShiftNotice(
      `${shiftTarget.name} has been shifted to ${projectNameOf(shiftProjectId)}.`,
    );
    setShiftTarget(null);
    setShiftProjectId("");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#114B5F]">Directory &amp; Crews</h1>
        <p className="text-sm text-slate-500">
          Manage your workforce roster, crew assignments, and cross-project staff transfers.
        </p>
      </div>

      {shiftNotice && (
        <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-xs font-semibold text-orange-900">
          {shiftNotice}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="relative lg:col-span-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, ID, or crew..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm focus:border-[#DF6111] focus:outline-none"
          />
        </div>

        {canManage && (
          <form
            onSubmit={handleAdd}
            className="flex flex-wrap gap-2 lg:col-span-2 lg:justify-end"
          >
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="New employee name"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#DF6111] focus:outline-none"
            />
            <input
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Role"
              className="w-36 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#DF6111] focus:outline-none"
            />
            <input
              value={crew}
              onChange={(e) => setCrew(e.target.value)}
              placeholder="Crew"
              className="w-40 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#DF6111] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-[#DF6111] px-4 py-2 text-sm font-semibold text-white hover:bg-[#c8550e]"
            >
              <Plus className="h-4 w-4" /> Add
            </button>
          </form>
        )}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-orange-100 bg-white shadow-xs">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 bg-[#FFFAF6] text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Employee</th>
              <th className="px-4 py-3">Role &amp; Crew</th>
              <th className="px-4 py-3">Assigned Project</th>
              <th className="px-4 py-3">Availability</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-xs text-slate-500">
                  No employees found for this project scope. Add your first worker above.
                </td>
              </tr>
            ) : (
              filtered.map((emp) => {
                const activeTask = state.tasks.find(
                  (t) => t.assignedEmployeeId === emp.id && t.status !== "DONE",
                );
                return (
                  <tr key={emp.id}>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#114B5F]">{emp.name}</div>
                      <div className="text-xs text-slate-400">{emp.number}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-slate-700">{emp.role}</div>
                      <div className="text-xs text-slate-400">{emp.crew}</div>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-[#114B5F]">
                      {projectNameOf(emp.projectId)}
                    </td>
                    <td className="px-4 py-3">
                      {activeTask ? (
                        <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-[#DF6111]">
                          On Task
                        </span>
                      ) : (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                          Available
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {canManage && (
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={state.projects.length < 2}
                            title={
                              state.projects.length < 2
                                ? "Create another project to shift employees"
                                : "Shift employee to another project"
                            }
                            onClick={() => {
                              const other =
                                state.projects.find((p) => p.id !== emp.projectId) ??
                                state.projects[0];
                              setShiftTarget(emp);
                              setShiftProjectId(other?.id ?? "");
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-orange-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#DF6111] transition hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <ArrowRightLeft className="h-3.5 w-3.5" /> Shift Project
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(emp)}
                            title="Delete"
                            aria-label={`Delete ${emp.name}`}
                            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-1.5 text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Shift Employee to Another Project Modal */}
      {shiftTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <h2 className="text-base font-bold text-[#114B5F]">
              Shift {shiftTarget.name} to Another Project
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Currently assigned to <strong>{projectNameOf(shiftTarget.projectId)}</strong>. Select
              the destination project where this worker is needed.
            </p>
            <label className="mt-3 block text-xs font-semibold text-slate-600">
              Destination Project
              <select
                value={shiftProjectId}
                onChange={(e) => setShiftProjectId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#114B5F] focus:border-[#DF6111] focus:outline-none"
              >
                {state.projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.code} — {p.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShiftTarget(null)}
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!shiftProjectId || shiftProjectId === shiftTarget.projectId}
                onClick={handleShiftConfirm}
                className="rounded-xl bg-[#DF6111] px-4 py-2 text-xs font-bold text-white hover:bg-[#c8550e] disabled:opacity-40"
              >
                Confirm Transfer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Employee Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <h2 className="text-base font-bold text-slate-900">
              Remove {deleteTarget.name}?
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              This action cannot be undone. <strong>{deleteTarget.name}</strong> (
              {deleteTarget.number}) and their associated records will be permanently removed from
              the directory.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteEmployee(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="rounded-xl bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
