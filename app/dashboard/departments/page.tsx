"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Edit3,
  FolderPlus,
  LayoutGrid,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";

import { useLocalStorage } from "../../../hooks/useLocalStorage";

type Department = {
  id: string;
  name: string;
  description: string;
  manager: string;
};

type Employee = {
  id: string;
  name: string;
  department: string;
};

type ModalType = "add" | "edit" | "delete" | null;

const initialDepartments: Department[] = [
  {
    id: "DEP001",
    name: "Engineering",
    description:
      "Building reliable technology and innovative digital solutions.",
    manager: "Michael Chen",
  },
  {
    id: "DEP002",
    name: "Design",
    description:
      "Creating intuitive products and meaningful user experiences.",
    manager: "Sarah Johnson",
  },
  {
    id: "DEP003",
    name: "Human Resources",
    description:
      "Supporting people, culture, and organizational development.",
    manager: "Emily Wilson",
  },
  {
    id: "DEP004",
    name: "Marketing",
    description:
      "Growing brand awareness and connecting with customers.",
    manager: "David Miller",
  },
  {
    id: "DEP005",
    name: "Finance",
    description:
      "Managing financial planning and business resources.",
    manager: "Not Assigned",
  },
  {
    id: "DEP006",
    name: "Operations",
    description:
      "Improving workflows and everyday business efficiency.",
    manager: "Not Assigned",
  },
];

const initialEmployees: Employee[] = [
  { id: "EMP001", name: "Sarah Johnson", department: "Design" },
  { id: "EMP002", name: "Michael Chen", department: "Engineering" },
  { id: "EMP003", name: "Emily Wilson", department: "Human Resources" },
  { id: "EMP004", name: "David Miller", department: "Marketing" },
  { id: "EMP005", name: "Olivia Brown", department: "Design" },
];

const emptyForm = {
  name: "",
  description: "",
  manager: "Not Assigned",
};

export default function DepartmentsPage() {
  const [departments, setDepartments, departmentsLoaded] =
    useLocalStorage<Department[]>(
      "buildops-departments",
      initialDepartments
    );

  const [employees, setEmployees, employeesLoaded] =
    useLocalStorage<Employee[]>(
      "buildops-employees",
      initialEmployees
    );

  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<ModalType>(null);
  const [selectedDepartment, setSelectedDepartment] =
    useState<Department | null>(null);

  const [form, setForm] = useState(emptyForm);

  const isLoaded = departmentsLoaded && employeesLoaded;

  const filteredDepartments = useMemo(() => {
    const query = search.trim().toLowerCase();

    return departments.filter(
      (department) =>
        department.name.toLowerCase().includes(query) ||
        department.description.toLowerCase().includes(query) ||
        department.manager.toLowerCase().includes(query)
    );
  }, [departments, search]);

  const getEmployeeCount = (departmentName: string) =>
    employees.filter(
      (employee) => employee.department === departmentName
    ).length;

  const totalAssignedEmployees = employees.filter((employee) =>
    departments.some(
      (department) => department.name === employee.department
    )
  ).length;

  function openAddModal() {
    setSelectedDepartment(null);
    setForm(emptyForm);
    setModal("add");
  }

  function openEditModal(department: Department) {
    setSelectedDepartment(department);
    setForm({
      name: department.name,
      description: department.description,
      manager: department.manager,
    });
    setModal("edit");
  }

  function openDeleteModal(department: Department) {
    setSelectedDepartment(department);
    setModal("delete");
  }

  function closeModal() {
    setModal(null);
    setSelectedDepartment(null);
  }

  function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isLoaded || !form.name.trim()) return;

    const cleanName = form.name.trim();

    const duplicate = departments.some(
      (department) =>
        department.name.toLowerCase() === cleanName.toLowerCase() &&
        department.id !== selectedDepartment?.id
    );

    if (duplicate) {
      window.alert("A department with this name already exists.");
      return;
    }

    if (modal === "add") {
      const nextId =
        Math.max(
          0,
          ...departments.map(
            (department) =>
              Number(department.id.replace("DEP", "")) || 0
          )
        ) + 1;

      const newDepartment: Department = {
        id: `DEP${String(nextId).padStart(3, "0")}`,
        name: cleanName,
        description: form.description.trim(),
        manager: form.manager.trim() || "Not Assigned",
      };

      setDepartments((previous) => [...previous, newDepartment]);
    }

    if (modal === "edit" && selectedDepartment) {
      const previousName = selectedDepartment.name;

      setDepartments((previous) =>
        previous.map((department) =>
          department.id === selectedDepartment.id
            ? {
                ...department,
                name: cleanName,
                description: form.description.trim(),
                manager: form.manager.trim() || "Not Assigned",
              }
            : department
        )
      );

      if (previousName !== cleanName) {
        setEmployees((previous) =>
          previous.map((employee) =>
            employee.department === previousName
              ? { ...employee, department: cleanName }
              : employee
          )
        );
      }
    }

    closeModal();
  }

  function handleDelete() {
    if (!selectedDepartment || !isLoaded) return;

    const assignedCount = getEmployeeCount(
      selectedDepartment.name
    );

    if (assignedCount > 0) return;

    setDepartments((previous) =>
      previous.filter(
        (department) =>
          department.id !== selectedDepartment.id
      )
    );

    closeModal();
  }

  const inputClass =
    "w-full rounded-xl border border-orange-100 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#FF6B00] focus:ring-2 focus:ring-orange-100";

  return (
    <div className="min-h-screen min-w-0 overflow-x-clip bg-[#fffaf6] text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-orange-100 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/dashboard"
              aria-label="Back to dashboard"
              className="rounded-xl border border-orange-100 p-2.5 text-slate-600 transition hover:bg-orange-50 hover:text-[#FF6B00]"
            >
              <ArrowLeft size={19} />
            </Link>

            <div className="min-w-0">
              <h1 className="truncate text-base font-bold sm:text-lg">
                Department Management
              </h1>
              <p className="truncate text-xs text-slate-400">
                BuildOps Enterprise Workspace
              </p>
            </div>
          </div>

          <span className="hidden rounded-full bg-orange-50 px-4 py-2 text-xs font-semibold text-orange-700 sm:block">
            ● Demo Mode
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
        {/* Intro */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-orange-100 px-3 py-1.5 text-xs font-bold text-orange-700">
              <Building2 size={14} />
              ORGANIZATION STRUCTURE
            </div>

            <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
              Departments Overview
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Organize departments and keep your workforce connected.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            disabled={!isLoaded}
            className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B00] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 transition hover:bg-[#e86100] disabled:opacity-50"
          >
            <Plus size={18} />
            Add Department
          </button>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              label: "Total Departments",
              value: departments.length,
              icon: Building2,
            },
            {
              label: "Assigned Employees",
              value: totalAssignedEmployees,
              icon: Users,
            },
            {
              label: "Departments with Teams",
              value: departments.filter(
                (department) => getEmployeeCount(department.name) > 0
              ).length,
              icon: CheckCircle2,
            },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm"
            >
              <div className="mb-4 inline-flex rounded-xl bg-orange-50 p-3 text-[#FF6B00]">
                <stat.icon size={22} />
              </div>

              <p className="text-sm text-slate-500">{stat.label}</p>
              <h3 className="mt-2 text-3xl font-bold">{stat.value}</h3>
            </motion.div>
          ))}
        </div>

        {/* Search */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex w-full max-w-md items-center gap-3 rounded-xl border border-orange-100 bg-white px-4 py-3 focus-within:border-[#FF6B00]">
            <Search size={18} className="shrink-0 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search departments..."
              className="min-w-0 flex-1 bg-transparent text-sm outline-none"
            />
          </div>

          <p className="text-xs text-slate-400">
            Showing {filteredDepartments.length} of{" "}
            {departments.length} departments
          </p>
        </div>

        {/* Department Cards */}
        <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredDepartments.map((department, index) => (
            <motion.div
              key={department.id}
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
              className="flex min-w-0 flex-col rounded-3xl border border-orange-100 bg-white p-6 shadow-sm transition hover:border-orange-200 hover:shadow-[0_18px_50px_rgba(255,107,0,0.08)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-orange-50 text-[#FF6B00]">
                  <Building2 size={25} />
                </div>

                <span className="rounded-full bg-orange-50 px-3 py-1 text-[11px] font-semibold text-orange-700">
                  {department.id}
                </span>
              </div>

              <h3 className="mt-6 text-xl font-bold">
                {department.name}
              </h3>

              <p className="mt-3 min-h-15 flex-1 text-sm leading-7 text-slate-500">
                {department.description || "No description added."}
              </p>

              <div className="mt-6 rounded-xl bg-[#fffaf6] p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-xs text-slate-500">
                    <Users size={15} />
                    Team Members
                  </span>
                  <span className="text-sm font-bold text-[#FF6B00]">
                    {getEmployeeCount(department.name)}
                  </span>
                </div>

                <div className="mt-3 border-t border-orange-100 pt-3">
                  <p className="text-xs text-slate-400">
                    Department Manager
                  </p>
                  <p className="mt-1 truncate text-sm font-semibold">
                    {department.manager}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  disabled={!isLoaded}
                  onClick={() => openEditModal(department)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-orange-200 px-4 py-3 text-sm font-semibold text-[#FF6B00] transition hover:bg-orange-50 disabled:opacity-50"
                >
                  <Edit3 size={16} />
                  Edit
                </button>

                <button
                  type="button"
                  disabled={!isLoaded}
                  onClick={() => openDeleteModal(department)}
                  className="flex items-center justify-center rounded-xl border border-red-100 px-4 py-3 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                  aria-label={`Delete ${department.name}`}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {filteredDepartments.length === 0 && (
          <div className="mt-6 rounded-2xl border border-orange-100 bg-white px-6 py-16 text-center">
            <Search size={32} className="mx-auto text-orange-300" />
            <h3 className="mt-4 font-bold">No departments found</h3>
            <p className="mt-2 text-sm text-slate-500">
              Try a different search or create a new department.
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
          <span>BuildOps Department Management — Frontend Demo</span>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 font-semibold text-[#FF6B00]"
          >
            Back to Dashboard
            <ArrowRight size={15} />
          </Link>
        </div>
      </main>

      {/* Modal */}
      <AnimatePresence>
        {modal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/55 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeModal();
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2 }}
              role="dialog"
              aria-modal="true"
              aria-label="Department management"
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-orange-100 bg-white p-6 shadow-2xl sm:p-8"
            >
              <div className="mb-7 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold">
                    {modal === "add" && "Add Department"}
                    {modal === "edit" && "Edit Department"}
                    {modal === "delete" && "Delete Department"}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    BuildOps Organization Management
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Close dialog"
                  className="rounded-xl bg-orange-50 p-2 text-slate-500 hover:text-[#FF6B00]"
                >
                  <X size={20} />
                </button>
              </div>

              {(modal === "add" || modal === "edit") && (
                <form onSubmit={handleSave} className="space-y-5">
                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Department Name
                    </label>
                    <input
                      required
                      value={form.name}
                      onChange={(event) =>
                        setForm({ ...form, name: event.target.value })
                      }
                      placeholder="e.g. Customer Success"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Description
                    </label>
                    <textarea
                      rows={4}
                      value={form.description}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          description: event.target.value,
                        })
                      }
                      placeholder="What does this department do?"
                      className={`${inputClass} resize-none`}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Department Manager
                    </label>
                    <select
                      value={form.manager}
                      onChange={(event) =>
                        setForm({ ...form, manager: event.target.value })
                      }
                      className={inputClass}
                    >
                      <option value="Not Assigned">Not Assigned</option>
                      {employees.map((employee) => (
                        <option key={employee.id} value={employee.name}>
                          {employee.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex gap-3 pt-3">
                    <button
                      type="button"
                      onClick={closeModal}
                      className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={!isLoaded}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#FF6B00] px-4 py-3 text-sm font-semibold text-white hover:bg-[#e86100] disabled:opacity-50"
                    >
                      {modal === "add" ? (
                        <FolderPlus size={17} />
                      ) : (
                        <Edit3 size={17} />
                      )}
                      {modal === "add" ? "Add Department" : "Save Changes"}
                    </button>
                  </div>
                </form>
              )}

              {modal === "delete" && selectedDepartment && (
                <div>
                  <div className="mb-5 inline-flex rounded-2xl bg-red-50 p-4 text-red-600">
                    <Trash2 size={28} />
                  </div>

                  <p className="text-sm leading-7 text-slate-600">
                    Delete{" "}
                    <strong className="text-slate-900">
                      {selectedDepartment.name}
                    </strong>
                    ?
                  </p>

                  {getEmployeeCount(selectedDepartment.name) > 0 ? (
                    <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-800">
                      This department has{" "}
                      {getEmployeeCount(selectedDepartment.name)} assigned
                      employee(s). Move them to another department before
                      deleting it.
                    </p>
                  ) : (
                    <p className="mt-3 text-sm leading-6 text-slate-500">
                      This will remove the department from your locally
                      saved demo data.
                    </p>
                  )}

                  <div className="mt-8 flex gap-3">
                    <button
                      type="button"
                      onClick={closeModal}
                      className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleDelete}
                      disabled={
                        !isLoaded ||
                        getEmployeeCount(selectedDepartment.name) > 0
                      }
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Trash2 size={17} />
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}