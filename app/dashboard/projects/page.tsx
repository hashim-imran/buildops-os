"use client";

import { useState } from "react";
import { ArrowRightLeft, Building2, CheckCircle2, Layers, Plus, Trash2, UserCheck } from "lucide-react";
import { useSitePulse, type Project, type TaskItem, type WorkType } from "@/lib/sitepulse-store";

const WORK_TYPES: WorkType[] = [
  "FRAMING",
  "CLEANUP",
  "LABELING",
  "ELECTRICAL",
  "CONCRETE",
  "OTHER",
];

export default function ProjectsPage() {
  const {
    state,
    addProject,
    deleteProject,
    addBuilding,
    deleteBuilding,
    addTask,
    deleteTask,
    cycleTaskStatus,
    moveTaskFloor,
  } = useSitePulse();
  const isAdmin = state.roleMode === "ADMIN";
  const canCreateProject = state.roleMode === "ADMIN" || state.roleMode === "MANAGER";
  const [deleteProjTarget, setDeleteProjTarget] = useState<Project | null>(null);
  const [deleteBldgTarget, setDeleteBldgTarget] = useState<{
    id: string;
    name: string;
    floors: number;
  } | null>(null);
  const [deleteTaskTarget, setDeleteTaskTarget] = useState<TaskItem | null>(null);
  const pid = state.selectedProjectId;
  const projects =
    pid === "ALL" ? state.projects : state.projects.filter((p) => p.id === pid);
  const allBuildings = projects.flatMap((p) =>
    p.buildings.map((b) => ({ ...b, projectId: p.id, projectCode: p.code })),
  );

  const [newProjOpen, setNewProjOpen] = useState(false);
  const [projCode, setProjCode] = useState("");
  const [projName, setProjName] = useState("");
  const [projLocation, setProjLocation] = useState("Toronto, ON");
  const [projBudget, setProjBudget] = useState("250000");
  const [initBldgName, setInitBldgName] = useState("Main Building");
  const [initBldgFloors, setInitBldgFloors] = useState("6");

  const [addBldgProjectId, setAddBldgProjectId] = useState<string | null>(null);
  const [newBldgName, setNewBldgName] = useState("");
  const [newBldgAddress, setNewBldgAddress] = useState("");
  const [newBldgFloors, setNewBldgFloors] = useState("4");

  const [buildingFilter, setBuildingFilter] = useState("");
  const [title, setTitle] = useState("");
  const [buildingId, setBuildingId] = useState(allBuildings[0]?.id ?? "");
  const [floor, setFloor] = useState("Floor 1");
  const [workType, setWorkType] = useState<WorkType>("CLEANUP");
  const [empId, setEmpId] = useState(state.employees[0]?.id ?? "");
  const [budgetUsd, setBudgetUsd] = useState("5000");
  const [durationVal, setDurationVal] = useState("8");
  const [durationUnit, setDurationUnit] = useState<"HOURS" | "MINUTES">("HOURS");
  const [dueDate, setDueDate] = useState("2026-12-20");
  const [adminBudgetOverride, setAdminBudgetOverride] = useState(false);
  const [taskNotice, setTaskNotice] = useState<string | null>(null);

  const formatTaskDuration = (hours: number) => {
    const mins = Math.max(0, Math.round(hours * 60));
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${m}m`;
    return m === 0 ? `${h}h` : `${h}h ${m}m`;
  };

  const floorOptionsFor = (count: number) =>
    Array.from({ length: Math.max(1, count) }, (_, i) => `Floor ${i + 1}`);

  const selectedAddBuilding =
    allBuildings.find((x) => x.id === buildingId) ?? allBuildings[0];
  const addFloorOptions = floorOptionsFor(selectedAddBuilding?.floors ?? 1);
  const effectiveAddFloor = addFloorOptions.includes(floor)
    ? floor
    : (addFloorOptions[0] ?? "Floor 1");

  const floorTasksOnSelected = selectedAddBuilding
    ? state.tasks.filter(
        (t) => t.buildingId === selectedAddBuilding.id && t.floor === effectiveAddFloor,
      )
    : [];
  const floorBudgetOnSelected = floorTasksOnSelected.reduce((s, t) => s + t.budgetUsd, 0);
  const floorSpentOnSelected = floorTasksOnSelected.reduce((s, t) => s + t.spentUsd, 0);
  const isFloorBudgetExhausted =
    floorTasksOnSelected.length > 0 &&
    floorBudgetOnSelected > 0 &&
    floorSpentOnSelected >= floorBudgetOnSelected;

  // Move Floor modal (continues existing budget & worked hours!)
  const [moveTarget, setMoveTarget] = useState<TaskItem | null>(null);
  const [nextFloor, setNextFloor] = useState("Floor 3");
  const [moveReason, setMoveReason] = useState("");

  // Smart Task Reassignment modal (when employee already has an incomplete active task)
  const [handoffPending, setHandoffPending] = useState<{
    draftTask: Omit<TaskItem, "id">;
    prevTask: TaskItem;
    empName: string;
  } | null>(null);
  const [handoffMode, setHandoffMode] = useState<"SKIPPED_URGENT" | "COMPLETED_EARLY">(
    "SKIPPED_URGENT",
  );
  const [handoffReason, setHandoffReason] = useState("");

  const tasks = state.tasks.filter((t) => {
    if (pid !== "ALL" && t.projectId !== pid) return false;
    if (buildingFilter && t.buildingId !== buildingFilter) return false;
    return true;
  });

  function buildingNameOf(bId: string): string {
    return (
      state.projects.flatMap((p) => p.buildings).find((b) => b.id === bId)?.name ??
      "Site Building"
    );
  }

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setTaskNotice(null);
    if (!title.trim()) {
      setTaskNotice("Please enter a task title first.");
      return;
    }
    const b = allBuildings.find((x) => x.id === buildingId) ?? allBuildings[0];
    if (!b) {
      setTaskNotice("Create a Project first (+ New Project) before assigning a task to a building.");
      return;
    }
    if (isFloorBudgetExhausted && (!isAdmin || !adminBudgetOverride)) {
      setTaskNotice(
        isAdmin
          ? `Budget for ${b.name} • ${effectiveAddFloor} is exhausted. Please check the Admin Budget Override approval box below.`
          : `Budget for ${b.name} • ${effectiveAddFloor} is exhausted ($${floorSpentOnSelected.toLocaleString()} / $${floorBudgetOnSelected.toLocaleString()}). Only an Admin can approve new tasks on this floor.`,
      );
      return;
    }
    const emp = empId ? state.employees.find((x) => x.id === empId) : undefined;
    const parsedBudget = Math.max(100, Number(budgetUsd) || 5000);
    const rawDur = Math.max(1, Number(durationVal) || 1);
    const targetHours =
      durationUnit === "MINUTES"
        ? Math.round((rawDur / 60) * 100) / 100
        : rawDur;
    const durationText =
      durationUnit === "MINUTES" ? `${rawDur}m` : `${rawDur}h`;

    const draftTask: Omit<TaskItem, "id"> = {
      projectId: b.projectId,
      buildingId: b.id,
      floor: effectiveAddFloor,
      workType,
      title: title.trim(),
      crewName: emp?.crew ?? "General Crew",
      assignedEmployeeId: emp?.id ?? "",
      assignedEmployeeName: emp?.name ?? "Unassigned",
      status: "IN_PROGRESS",
      targetHours,
      workedHours: 0,
      budgetUsd: parsedBudget,
      spentUsd: 0,
      dueDate: dueDate || "2026-12-20",
      floorHistory: [
        `Started on ${effectiveAddFloor} (${durationText} target • $${parsedBudget.toLocaleString()} budget)`,
      ],
    };

    if (emp) {
      const existingActive = state.tasks.find(
        (t) => t.assignedEmployeeId === emp.id && t.status !== "DONE",
      );
      if (existingActive) {
        setHandoffPending({
          draftTask,
          prevTask: existingActive,
          empName: emp.name,
        });
        setHandoffMode("SKIPPED_URGENT");
        setHandoffReason("");
        return;
      }
    }

    addTask({
      ...draftTask,
      adminBudgetOverride: isFloorBudgetExhausted && isAdmin && adminBudgetOverride,
    });
    setAdminBudgetOverride(false);
    setTitle("");
  }

  function handleConfirmHandoff() {
    if (!handoffPending) return;
    if (handoffMode === "SKIPPED_URGENT" && !handoffReason.trim()) return;
    addTask({
      ...handoffPending.draftTask,
      adminBudgetOverride: isFloorBudgetExhausted && isAdmin && adminBudgetOverride,
      handoff: {
        mode: handoffMode,
        previousTaskId: handoffPending.prevTask.id,
        reason: handoffReason.trim(),
      },
    });
    setHandoffPending(null);
    setHandoffReason("");
    setAdminBudgetOverride(false);
    setTitle("");
  }

  function handleCreateProject(e: React.FormEvent) {
    e.preventDefault();
    if (!projCode.trim() || !projName.trim()) return;
    addProject({
      code: projCode.trim(),
      name: projName.trim(),
      location: projLocation.trim() || "Toronto, ON",
      budgetUsd: Math.max(1000, Number(projBudget) || 250000),
      buildingName: initBldgName.trim() || "Main Building",
      buildingAddress: projLocation.trim() || "Site Address",
      floors: Math.max(1, Number(initBldgFloors) || 4),
    });
    setProjCode("");
    setProjName("");
    setNewProjOpen(false);
  }

  function handleAddBuildingSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!addBldgProjectId || !newBldgName.trim()) return;
    addBuilding(addBldgProjectId, {
      name: newBldgName.trim(),
      address: newBldgAddress.trim() || "Site Wing",
      floors: Math.max(1, Number(newBldgFloors) || 4),
    });
    setNewBldgName("");
    setNewBldgAddress("");
    setAddBldgProjectId(null);
  }

  function handleMoveSubmit() {
    if (!moveTarget || !nextFloor.trim()) return;
    moveTaskFloor(moveTarget.id, nextFloor.trim(), moveReason.trim() || "Urgent floor shift");
    setMoveTarget(null);
    setMoveReason("");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#114B5F]">
            Projects, Buildings, Floors &amp; Tasks
          </h1>
          <p className="text-sm text-slate-500">
            Track active work per building and floor (Cleanup, Labeling, Framing). Moving a task to
            an urgent floor continues its existing budget and worked hours without resetting.
          </p>
        </div>
        {canCreateProject && (
          <button
            type="button"
            onClick={() => setNewProjOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#DF6111] px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#c8550e]"
          >
            <Plus className="h-4 w-4" /> New Project
          </button>
        )}
      </div>

      {/* Project & Building Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {projects.map((p) => (
          <div key={p.id} className="rounded-2xl border border-orange-100 bg-white p-5 shadow-xs">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-xs font-bold text-[#DF6111]">{p.code}</span>
                <h2 className="text-lg font-bold text-[#114B5F]">{p.name}</h2>
                <p className="text-xs text-slate-500">{p.location}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-[#DF6111]">
                  {p.status}
                </span>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => setDeleteProjTarget(p)}
                    aria-label={`Delete project ${p.name}`}
                    className="rounded-lg border border-orange-200 p-1.5 text-slate-500 hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Buildings ({p.buildings.length})
                </span>
                {canCreateProject && (
                  <button
                    type="button"
                    onClick={() => setAddBldgProjectId(p.id)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#DF6111] hover:underline"
                  >
                    <Plus className="h-3 w-3" /> Add Building
                  </button>
                )}
              </div>
              {p.buildings.map((b) => {
                const activeOnBuilding = state.tasks.filter(
                  (t) => t.buildingId === b.id && t.status !== "DONE",
                ).length;
                return (
                  <div key={b.id} className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setBuildingFilter((curr) => (curr === b.id ? "" : b.id))
                      }
                      className={`flex min-w-0 flex-1 items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                        buildingFilter === b.id
                          ? "border-[#DF6111] bg-orange-50"
                          : "border-orange-100/70 bg-[#FFFAF6] hover:border-orange-300"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2 font-semibold text-[#114B5F]">
                        <Building2 className="h-3.5 w-3.5 shrink-0 text-[#DF6111]" />
                        <span className="truncate">{b.name}</span>
                      </span>
                      <span className="shrink-0 pl-2 text-slate-500">
                        {b.floors} floors • {activeOnBuilding} active tasks
                      </span>
                    </button>
                    {canCreateProject && (
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteBldgTarget({
                            id: b.id,
                            name: b.name,
                            floors: b.floors,
                          })
                        }
                        title="Delete building"
                        aria-label={`Delete building ${b.name}`}
                        className="shrink-0 rounded-xl border border-orange-100 bg-white p-2 text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Add Task — Admin & Project Manager Only */}
      {canCreateProject ? (
      <form
        onSubmit={handleCreate}
        className="space-y-3 rounded-2xl border border-orange-100 bg-white p-4 shadow-xs"
      >
        {allBuildings.length === 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2.5 text-xs font-semibold text-orange-900">
            <span>
              No project created yet — create your first project &amp; building before assigning tasks.
            </span>
            {canCreateProject && (
              <button
                type="button"
                onClick={() => setNewProjOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#DF6111] px-2.5 py-1 text-xs font-bold text-white hover:bg-[#c8550e]"
              >
                <Plus className="h-3.5 w-3.5" /> New Project
              </button>
            )}
          </div>
        )}

        {taskNotice && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800">
            {taskNotice}
          </div>
        )}

        {isFloorBudgetExhausted && selectedAddBuilding && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
            <div className="font-bold">
              Floor Budget Exhausted — {selectedAddBuilding.name} • {effectiveAddFloor} ($
              {floorSpentOnSelected.toLocaleString()} / ${floorBudgetOnSelected.toLocaleString()})
            </div>
            {isAdmin ? (
              <label className="mt-1.5 flex cursor-pointer items-center gap-2 font-semibold text-red-900">
                <input
                  type="checkbox"
                  checked={adminBudgetOverride}
                  onChange={(e) => setAdminBudgetOverride(e.target.checked)}
                  className="h-3.5 w-3.5 accent-red-600"
                />
                Admin Approval: Authorize budget override to assign a new task on this floor.
              </label>
            ) : (
              <p className="mt-0.5 text-red-700">
                No additional tasks can be assigned to this floor until an{" "}
                <strong>Admin</strong> explicitly approves a budget override.
              </p>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <label className="block lg:col-span-2">
            <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Task Title
            </span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Floor 2 Corridor Cleanup"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#DF6111] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Building
            </span>
            <select
              value={selectedAddBuilding?.id ?? ""}
              onChange={(e) => {
                const nextId = e.target.value;
                setBuildingId(nextId);
                const nextB = allBuildings.find((x) => x.id === nextId);
                const nextOpts = floorOptionsFor(nextB?.floors ?? 1);
                if (!nextOpts.includes(floor)) {
                  setFloor(nextOpts[0] ?? "Floor 1");
                }
              }}
              className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-medium text-[#114B5F] focus:border-[#DF6111] focus:outline-none"
            >
              {allBuildings.length === 0 ? (
                <option value="">— Create a Project first —</option>
              ) : (
                allBuildings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.projectCode}: {b.name} ({b.floors}F)
                  </option>
                ))
              )}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Floor (1–{selectedAddBuilding?.floors ?? 1})
            </span>
            <select
              value={effectiveAddFloor}
              onChange={(e) => setFloor(e.target.value)}
              disabled={allBuildings.length === 0}
              className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-medium text-[#114B5F] focus:border-[#DF6111] focus:outline-none disabled:opacity-50"
            >
              {addFloorOptions.map((fl) => (
                <option key={fl} value={fl}>
                  {fl}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Work Type
            </span>
            <select
              value={workType}
              onChange={(e) => setWorkType(e.target.value as WorkType)}
              className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-medium text-[#114B5F] focus:border-[#DF6111] focus:outline-none"
            >
              {WORK_TYPES.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={
                allBuildings.length === 0 ||
                (isFloorBudgetExhausted && (!isAdmin || !adminBudgetOverride))
              }
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#DF6111] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#c8550e] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus className="h-4 w-4" /> Add Task
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block">
            <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Assign Employee (Optional)
            </span>
            <select
              value={empId}
              onChange={(e) => setEmpId(e.target.value)}
              aria-label="Assign active employee"
              className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs text-[#114B5F] focus:border-[#DF6111] focus:outline-none"
            >
              {state.employees.length === 0 ? (
                <option value="">Unassigned (Add employees in Directory &amp; Crews)</option>
              ) : (
                <>
                  <option value="">Unassigned</option>
                  {state.employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name} ({e.crew})
                    </option>
                  ))}
                </>
              )}
            </select>
          </label>

          <div className="block">
            <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Assigned Time (Hrs / Mins)
            </span>
            <div className="flex gap-1.5">
              <input
                type="number"
                min={1}
                value={durationVal}
                onChange={(e) => setDurationVal(e.target.value)}
                aria-label="Task duration amount"
                className="w-24 rounded-xl border border-slate-200 px-2.5 py-2 text-xs focus:border-[#DF6111] focus:outline-none"
              />
              <select
                value={durationUnit}
                onChange={(e) => setDurationUnit(e.target.value as "HOURS" | "MINUTES")}
                aria-label="Task duration unit"
                className="flex-1 rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-medium text-[#114B5F] focus:border-[#DF6111] focus:outline-none"
              >
                <option value="HOURS">Hours</option>
                <option value="MINUTES">Minutes</option>
              </select>
            </div>
          </div>

          <label className="block">
            <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Due Date
            </span>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs text-[#114B5F] focus:border-[#DF6111] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Task Budget ($ USD)
            </span>
            <input
              type="number"
              min={100}
              value={budgetUsd}
              onChange={(e) => setBudgetUsd(e.target.value)}
              placeholder="e.g., 5000"
              aria-label="Task budget USD"
              className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs focus:border-[#DF6111] focus:outline-none"
            />
          </label>
        </div>
      </form>
      ) : (
        <div className="rounded-2xl border border-orange-100 bg-white px-4 py-3 text-xs font-medium text-slate-500">
          Tasks are created and assigned by <strong>Admin</strong> or{" "}
          <strong>Project Manager</strong>. You can update task progress below.
        </div>
      )}

      {/* Tasks List */}
      <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-xs">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#114B5F]">
            Active Building &amp; Floor Tasks ({tasks.length})
          </h2>
          {buildingFilter && (
            <button
              type="button"
              onClick={() => setBuildingFilter("")}
              className="text-xs font-semibold text-[#DF6111] hover:underline"
            >
              Show all buildings
            </button>
          )}
        </div>

        <div className="space-y-3">
          {tasks.map((t) => (
            <div
              key={t.id}
              className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-orange-100/80 bg-[#FFFAF6]/60 p-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-[#114B5F]">{t.title}</span>
                  <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-[#DF6111]">
                    {t.workType}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#114B5F] ring-1 ring-orange-200/80">
                    <Layers className="h-3 w-3 text-[#DF6111]" />
                    {buildingNameOf(t.buildingId)} • {t.floor}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#DF6111]">
                    <UserCheck className="h-3.5 w-3.5" /> Active: {t.assignedEmployeeName}
                  </span>
                  <span>• {t.crewName}</span>
                  <span>
                    • Budget: <strong>${(t.spentUsd ?? 0).toLocaleString()}</strong> / $
                    {(t.budgetUsd ?? 0).toLocaleString()} (continued)
                  </span>
                  <span>
                    • {formatTaskDuration(t.workedHours)} / {formatTaskDuration(t.targetHours)}
                  </span>
                  <span>• Due {t.dueDate}</span>
                </div>

                {t.floorHistory && t.floorHistory.length > 0 && (
                  <div className="mt-1.5 space-y-0.5 border-l-2 border-orange-200 pl-2.5 text-[11px] text-slate-500">
                    {t.floorHistory.map((entry, idx) => (
                      <div key={idx}>{entry}</div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const bldg = state.projects
                      .flatMap((p) => p.buildings)
                      .find((b) => b.id === t.buildingId);
                    const opts = floorOptionsFor(bldg?.floors ?? 1);
                    const suggested = opts.find((fl) => fl !== t.floor) ?? opts[0] ?? "Floor 1";
                    setMoveTarget(t);
                    setNextFloor(suggested);
                    setMoveReason("Urgent cleanup on next floor");
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-orange-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#DF6111] hover:bg-orange-50"
                >
                  <ArrowRightLeft className="h-3.5 w-3.5" /> Move Floor (Keep Budget)
                </button>
                <button
                  type="button"
                  onClick={() => cycleTaskStatus(t.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#DF6111] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#c8550e]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {t.status}
                </button>
                {canCreateProject && (
                  <button
                    type="button"
                    onClick={() => setDeleteTaskTarget(t)}
                    aria-label={`Delete task ${t.title}`}
                    className="rounded-xl border border-orange-200 bg-white p-1.5 text-slate-500 hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Smart Task Reassignment Modal (Previous Task Still Incomplete) */}
      {handoffPending && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl">
            <h2 className="text-base font-bold text-[#114B5F]">
              Previous Task Still Active — {handoffPending.empName}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              <strong>{handoffPending.empName}</strong> has not completed{" "}
              <strong>{handoffPending.prevTask.title}</strong> ({handoffPending.prevTask.floor})
              yet — Worked:{" "}
              <strong>{formatTaskDuration(handoffPending.prevTask.workedHours)}</strong> /{" "}
              <strong>{formatTaskDuration(handoffPending.prevTask.targetHours)}</strong> (Remaining:{" "}
              <strong>
                {formatTaskDuration(
                  Math.max(
                    0,
                    handoffPending.prevTask.targetHours - handoffPending.prevTask.workedHours,
                  ),
                )}
              </strong>
              ) • Budget:{" "}
              <strong>
                ${handoffPending.prevTask.spentUsd.toLocaleString()} / $
                {handoffPending.prevTask.budgetUsd.toLocaleString()}
              </strong>
              .
            </p>

            <div className="mt-4 space-y-2.5">
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-xs transition ${
                  handoffMode === "SKIPPED_URGENT"
                    ? "border-[#DF6111] bg-orange-50/70"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <input
                  type="radio"
                  name="handoffMode"
                  checked={handoffMode === "SKIPPED_URGENT"}
                  onChange={() => setHandoffMode("SKIPPED_URGENT")}
                  className="mt-0.5 accent-[#DF6111]"
                />
                <div>
                  <div className="font-bold text-[#114B5F]">
                    Skip / Pause for Urgent Task (Keep Previous Budget &amp; Continue Shift)
                  </div>
                  <div className="mt-0.5 text-slate-500">
                    Logs worked &amp; remaining time on the previous task, carries over its budget (
                    ${handoffPending.prevTask.budgetUsd.toLocaleString()}) to{" "}
                    <strong>{handoffPending.draftTask.title}</strong>, and continues clock-in from
                    where they left off.
                  </div>
                </div>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-xs transition ${
                  handoffMode === "COMPLETED_EARLY"
                    ? "border-emerald-500 bg-emerald-50/60"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <input
                  type="radio"
                  name="handoffMode"
                  checked={handoffMode === "COMPLETED_EARLY"}
                  onChange={() => setHandoffMode("COMPLETED_EARLY")}
                  className="mt-0.5 accent-emerald-600"
                />
                <div>
                  <div className="font-bold text-emerald-800">
                    Previous Task Completed Early (Mark DONE)
                  </div>
                  <div className="mt-0.5 text-slate-500">
                    Marks <strong>{handoffPending.prevTask.title}</strong> as completed ahead of
                    schedule in its history and assigns the new task with its own budget.
                  </div>
                </div>
              </label>

              {handoffMode === "SKIPPED_URGENT" && (
                <label className="block pt-1 text-xs font-semibold text-slate-600">
                  Reason for Skipping / Urgent Reassignment *
                  <input
                    value={handoffReason}
                    onChange={(e) => setHandoffReason(e.target.value)}
                    placeholder="e.g., Urgent electrical work needed on Floor 3"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#114B5F] focus:border-[#DF6111] focus:outline-none"
                  />
                </label>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setHandoffPending(null)}
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={handoffMode === "SKIPPED_URGENT" && !handoffReason.trim()}
                onClick={handleConfirmHandoff}
                className="rounded-xl bg-[#DF6111] px-4 py-2 text-xs font-bold text-white hover:bg-[#c8550e] disabled:opacity-40"
              >
                Confirm &amp; Assign Task
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Move Floor Modal — Preserves Existing Budget & Worked Hours */}
      {moveTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <h2 className="text-base font-bold text-[#114B5F]">
              Move Task to Urgent Floor (Continue Budget)
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Moving <strong>{moveTarget.title}</strong> from{" "}
              <strong>{moveTarget.floor}</strong> will <strong>NOT</strong> reset its budget —{" "}
              <strong>
                ${(moveTarget.spentUsd ?? 0).toLocaleString()} / $
                {(moveTarget.budgetUsd ?? 0).toLocaleString()}
              </strong>{" "}
              and <strong>{moveTarget.workedHours}h</strong> will continue seamlessly.
            </p>

            <div className="mt-3 space-y-2.5">
              {(() => {
                const moveBldg = state.projects
                  .flatMap((p) => p.buildings)
                  .find((b) => b.id === moveTarget.buildingId);
                const moveOpts = floorOptionsFor(moveBldg?.floors ?? 1);
                return (
                  <label className="block text-xs font-semibold text-slate-600">
                    New Floor (1–{moveBldg?.floors ?? 1})
                    <select
                      value={moveOpts.includes(nextFloor) ? nextFloor : (moveOpts[0] ?? "Floor 1")}
                      onChange={(e) => setNextFloor(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#114B5F]"
                    >
                      {moveOpts.map((fl) => (
                        <option key={fl} value={fl}>
                          {fl}
                        </option>
                      ))}
                    </select>
                  </label>
                );
              })()}
              <label className="block text-xs font-semibold text-slate-600">
                Reason
                <input
                  value={moveReason}
                  onChange={(e) => setMoveReason(e.target.value)}
                  placeholder="e.g., Urgent cleanup needed on next floor"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#114B5F]"
                />
              </label>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setMoveTarget(null)}
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!nextFloor.trim()}
                onClick={handleMoveSubmit}
                className="rounded-xl bg-[#DF6111] px-4 py-2 text-xs font-bold text-white disabled:opacity-40"
              >
                Confirm Floor Move
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Building Confirmation Modal */}
      {deleteBldgTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <h2 className="text-base font-bold text-slate-900">
              Delete {deleteBldgTarget.name}?
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              This action cannot be undone. <strong>{deleteBldgTarget.name}</strong> (
              {deleteBldgTarget.floors} floors) and its linked tasks will be permanently removed
              from this project.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteBldgTarget(null)}
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (buildingFilter === deleteBldgTarget.id) setBuildingFilter("");
                  deleteBuilding(deleteBldgTarget.id);
                  setDeleteBldgTarget(null);
                }}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Project Modal */}
      {newProjOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleCreateProject}
            className="w-full max-w-md space-y-3 rounded-2xl bg-white p-5 shadow-xl"
          >
            <h2 className="text-base font-bold text-[#114B5F]">Create New Project</h2>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                value={projCode}
                onChange={(e) => setProjCode(e.target.value)}
                placeholder="Code (e.g., WST-401)"
                required
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="number"
                min={1000}
                value={projBudget}
                onChange={(e) => setProjBudget(e.target.value)}
                placeholder="Budget USD"
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <input
              value={projName}
              onChange={(e) => setProjName(e.target.value)}
              placeholder="Project name (e.g., Westside Medical Plaza)"
              required
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              value={projLocation}
              onChange={(e) => setProjLocation(e.target.value)}
              placeholder="Location (e.g., Brampton, ON)"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-3 gap-2.5">
              <input
                value={initBldgName}
                onChange={(e) => setInitBldgName(e.target.value)}
                placeholder="Initial building"
                className="col-span-2 rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="number"
                min={1}
                value={initBldgFloors}
                onChange={(e) => setInitBldgFloors(e.target.value)}
                placeholder="Floors"
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setNewProjOpen(false)}
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#DF6111] px-4 py-2 text-xs font-bold text-white"
              >
                Create Project
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Building Modal */}
      {addBldgProjectId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleAddBuildingSubmit}
            className="w-full max-w-md space-y-3 rounded-2xl bg-white p-5 shadow-xl"
          >
            <h2 className="text-base font-bold text-[#114B5F]">Add Building to Project</h2>
            <input
              value={newBldgName}
              onChange={(e) => setNewBldgName(e.target.value)}
              placeholder="Building name (e.g., East Wing Tower C)"
              required
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-3 gap-2.5">
              <input
                value={newBldgAddress}
                onChange={(e) => setNewBldgAddress(e.target.value)}
                placeholder="Address"
                className="col-span-2 rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="number"
                min={1}
                value={newBldgFloors}
                onChange={(e) => setNewBldgFloors(e.target.value)}
                placeholder="Floors"
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddBldgProjectId(null)}
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#DF6111] px-4 py-2 text-xs font-bold text-white"
              >
                Add Building
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Confirm Delete Project Modal (Admin only) */}
      {deleteProjTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <h2 className="text-base font-bold text-[#114B5F]">
              Delete Project — {deleteProjTarget.code}?
            </h2>
            <p className="mt-1.5 text-xs text-slate-500">
              This will permanently remove <strong>{deleteProjTarget.name}</strong> and its linked
              site tasks from the active workspace.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteProjTarget(null)}
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteProject(deleteProjTarget.id);
                  setDeleteProjTarget(null);
                }}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Task Modal */}
      {deleteTaskTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <h2 className="text-base font-bold text-[#114B5F]">Delete Task?</h2>
            <p className="mt-1.5 text-xs text-slate-500">
              Remove <strong>{deleteTaskTarget.title}</strong> ({deleteTaskTarget.floor})?
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTaskTarget(null)}
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteTask(deleteTaskTarget.id);
                  setDeleteTaskTarget(null);
                }}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700"
              >
                Delete Task
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
