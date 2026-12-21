"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export type RoleMode = "ADMIN" | "MANAGER" | "OPERATOR";

export type Project = {
  id: string;
  code: string;
  name: string;
  location: string;
  status: "ACTIVE" | "ON_HOLD" | "ARCHIVED";
  budgetUsd: number;
  spentUsd: number;
  buildings: { id: string; name: string; address: string; floors: number }[];
};

export type WorkType =
  | "FRAMING"
  | "CLEANUP"
  | "LABELING"
  | "ELECTRICAL"
  | "CONCRETE"
  | "OTHER";

export type TaskItem = {
  id: string;
  projectId: string;
  buildingId: string;
  floor: string;
  workType: WorkType;
  title: string;
  crewName: string;
  assignedEmployeeId: string;
  assignedEmployeeName: string;
  status: "OPEN" | "IN_PROGRESS" | "VERIFY" | "DONE";
  targetHours: number;
  workedHours: number;
  budgetUsd: number;
  spentUsd: number;
  dueDate: string;
  floorHistory?: string[];
};

export type Employee = {
  id: string;
  number: string;
  name: string;
  role: string;
  crew: string;
  projectId: string;
  status: "ACTIVE" | "INACTIVE";
  clockState: "CLOCKED_IN" | "ON_BREAK" | "CLOCKED_OUT";
  hourlyRateUsd: number;
  lastClockAt: string;
};

export type LeaveRequest = {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeNumber: string;
  type: "VACATION" | "SICK" | "PERSONAL";
  payLabel: "PAID" | "UNPAID";
  startDate: string;
  endDate: string;
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";
  reviewerNote?: string | null;
};

export type Certification = {
  id: string;
  employeeId: string;
  employeeName: string;
  typeName: string;
  certNumber: string;
  expiryDate: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED" | "ARCHIVED";
};

export type Permit = {
  id: string;
  projectId: string;
  number: string;
  type: string;
  authority: string;
  expiryDate: string;
  status: "DRAFT" | "ACTIVE" | "EXPIRED" | "CLOSED";
};

export type Inspection = {
  id: string;
  projectId: string;
  title: string;
  scheduledDate: string;
  inspector: string;
  status: "SCHEDULED" | "PASSED" | "FAILED";
  outcomeNote?: string | null;
};

export type DailyLog = {
  id: string;
  projectId: string;
  date: string;
  weather: string;
  headcount: number;
  summary: string;
  author: string;
};

export type Incident = {
  id: string;
  projectId: string;
  title: string;
  category: "SAFETY" | "EQUIPMENT" | "QUALITY" | "DELAY";
  severity: "LOW" | "MEDIUM" | "HIGH";
  status: "OPEN" | "INVESTIGATING" | "RESOLVED";
  reportedAt: string;
  reportedBy: string;
};

export type TimeLog = {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeNumber: string;
  projectId: string;
  date: string;
  clockIn: string;
  clockOut: string | null;
  breakMinutes: number;
  workedHours: number;
  status: "ACTIVE" | "PARTIAL" | "COMPLETED";
};

export type TodoItem = {
  id: string;
  projectId: string;
  title: string;
  assignee: string;
  priority: "LOW" | "MEDIUM" | "HIGH";
  dueDate: string;
  completed: boolean;
};

export type ScheduleEvent = {
  id: string;
  projectId: string;
  title: string;
  crewName: string;
  date: string;
  startTime: string;
  endTime: string;
  type: "SHIFT" | "MILESTONE" | "INSPECTION" | "DELIVERY";
  notes: string;
};

export type SiteDocument = {
  id: string;
  projectId: string;
  title: string;
  category: "BLUEPRINT" | "PERMIT" | "CONTRACT" | "SAFETY" | "PHOTO";
  version: string;
  uploadedBy: string;
  uploadedAt: string;
  fileUrl: string;
  notes: string;
};

export type ChecklistTemplate = {
  id: string;
  title: string;
  category: string;
  items: string[];
};

export type FormSubmission = {
  id: string;
  projectId: string;
  templateId: string;
  templateTitle: string;
  submittedBy: string;
  submittedAt: string;
  status: "PASSED" | "ISSUES_FOUND";
  checkedCount: number;
  totalCount: number;
  notes: string;
};

export type PayrollEntry = {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeNumber: string;
  hourlyRateUsd: number;
  regularHours: number;
  overtimeHours: number;
  paidLeaveHours: number;
  bonusUsd: number;
  deductionsUsd: number;
  grossPayUsd: number;
  netPayUsd: number;
};

export type PayrollRun = {
  id: string;
  periodStart: string;
  periodEnd: string;
  status: "DRAFT" | "APPROVED" | "PAID";
  totalHours: number;
  totalGrossUsd: number;
  totalNetUsd: number;
  paidAt: string | null;
  entries: PayrollEntry[];
};

export type ProjectExpense = {
  id: string;
  projectId: string;
  category: "MATERIAL" | "EQUIPMENT" | "SUBCONTRACTOR" | "OTHER";
  description: string;
  amountUsd: number;
  date: string;
};

export type SitePulseState = {
  selectedProjectId: string;
  roleMode: RoleMode;
  loading: boolean;
  projects: Project[];
  tasks: TaskItem[];
  employees: Employee[];
  timeLogs: TimeLog[];
  leaveRequests: LeaveRequest[];
  certifications: Certification[];
  permits: Permit[];
  inspections: Inspection[];
  dailyLogs: DailyLog[];
  incidents: Incident[];
  todos: TodoItem[];
  scheduleEvents: ScheduleEvent[];
  documents: SiteDocument[];
  checklistTemplates: ChecklistTemplate[];
  formSubmissions: FormSubmission[];
  payrollRuns: PayrollRun[];
  projectExpenses: ProjectExpense[];
};

const EMPTY_STATE: SitePulseState = {
  selectedProjectId: "ALL",
  roleMode: "ADMIN",
  loading: true,
  projects: [],
  tasks: [],
  employees: [],
  timeLogs: [],
  leaveRequests: [],
  certifications: [],
  permits: [],
  inspections: [],
  dailyLogs: [],
  incidents: [],
  todos: [],
  scheduleEvents: [],
  documents: [],
  checklistTemplates: [],
  formSubmissions: [],
  payrollRuns: [],
  projectExpenses: [],
};

type SitePulseContextValue = {
  state: SitePulseState;
  setSelectedProjectId: (id: string) => void;
  setRoleMode: (mode: RoleMode) => void;
  refreshWorkspace: () => Promise<void>;
  toggleEmployeeClock: (employeeId: string, next: Employee["clockState"]) => void;
  decideLeave: (id: string, status: "APPROVED" | "REJECTED", note: string) => void;
  addProject: (input: {
    code: string;
    name: string;
    location: string;
    budgetUsd: number;
    buildingName: string;
    buildingAddress: string;
    floors: number;
  }) => void;
  deleteProject: (projectId: string) => void;
  addBuilding: (
    projectId: string,
    building: { name: string; address: string; floors: number },
  ) => void;
  deleteBuilding: (buildingId: string) => void;
  addTask: (
    task: Omit<TaskItem, "id"> & {
      adminBudgetOverride?: boolean;
      handoff?: {
        mode: "COMPLETED_EARLY" | "SKIPPED_URGENT";
        previousTaskId: string;
        reason?: string;
      };
    },
  ) => void;
  deleteTask: (taskId: string) => void;
  cycleTaskStatus: (id: string) => void;
  moveTaskFloor: (id: string, nextFloor: string, reason: string) => void;
  approveFloorBudget: (taskId: string, extraBudgetUsd: number) => void;
  approveTaskExtraHours: (taskId: string, extraHours: number) => void;
  addEmployee: (emp: Omit<Employee, "id" | "clockState" | "lastClockAt">) => void;
  deleteEmployee: (employeeId: string) => void;
  transferEmployeeProject: (employeeId: string, projectId: string) => void;
  decideCertification: (id: string, status: Certification["status"]) => void;
  addCertification: (cert: Omit<Certification, "id">) => void;
  updateInspectionStatus: (id: string, status: Inspection["status"], note?: string) => void;
  addPermit: (permit: Omit<Permit, "id">) => void;
  addDailyLog: (log: Omit<DailyLog, "id">) => void;
  addIncident: (inc: Omit<Incident, "id">) => void;
  updateIncidentStatus: (id: string, status: Incident["status"]) => void;
  addTodo: (todo: Omit<TodoItem, "id" | "completed">) => void;
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
  addScheduleEvent: (ev: Omit<ScheduleEvent, "id">) => void;
  deleteScheduleEvent: (id: string) => void;
  addDocument: (doc: Omit<SiteDocument, "id" | "uploadedAt">) => void;
  deleteDocument: (id: string) => void;
  addChecklistTemplate: (tpl: Omit<ChecklistTemplate, "id">) => void;
  submitForm: (sub: Omit<FormSubmission, "id" | "submittedAt">) => void;
  updateEmployeeRate: (employeeId: string, hourlyRateUsd: number) => void;
  createPayrollRun: (input: {
    periodStart: string;
    periodEnd: string;
    entries: Omit<PayrollEntry, "id" | "grossPayUsd" | "netPayUsd">[];
  }) => void;
  updatePayrollRunStatus: (id: string, status: "APPROVED" | "PAID") => void;
  deletePayrollRun: (id: string) => void;
  addProjectExpense: (exp: Omit<ProjectExpense, "id">) => void;
  deleteProjectExpense: (id: string) => void;
};

const SitePulseContext = createContext<SitePulseContextValue | null>(null);

export function SitePulseProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SitePulseState>(EMPTY_STATE);

  const applyServerSnapshot = useCallback((data: Partial<SitePulseState>) => {
    setState((prev) => ({
      ...prev,
      loading: false,
      projects: data.projects ?? prev.projects,
      tasks: data.tasks ?? prev.tasks,
      employees: data.employees ?? prev.employees,
      timeLogs: data.timeLogs ?? prev.timeLogs,
      leaveRequests: data.leaveRequests ?? prev.leaveRequests,
      certifications: data.certifications ?? prev.certifications,
      permits: data.permits ?? prev.permits,
      inspections: data.inspections ?? prev.inspections,
      dailyLogs: data.dailyLogs ?? prev.dailyLogs,
      incidents: data.incidents ?? prev.incidents,
      todos: data.todos ?? prev.todos,
      scheduleEvents: data.scheduleEvents ?? prev.scheduleEvents,
      documents: data.documents ?? prev.documents,
      checklistTemplates: data.checklistTemplates ?? prev.checklistTemplates,
      formSubmissions: data.formSubmissions ?? prev.formSubmissions,
      payrollRuns: data.payrollRuns ?? prev.payrollRuns,
      projectExpenses: data.projectExpenses ?? prev.projectExpenses,
      selectedProjectId:
        prev.selectedProjectId !== "ALL" &&
        data.projects &&
        !data.projects.some((p) => p.id === prev.selectedProjectId)
          ? "ALL"
          : prev.selectedProjectId,
    }));
  }, []);

  const refreshWorkspace = useCallback(async () => {
    try {
      const res = await fetch("/api/workspace", {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) {
        setState((prev) => ({ ...prev, loading: false }));
        return;
      }
      const data = (await res.json()) as Partial<SitePulseState>;
      applyServerSnapshot(data);
    } catch {
      setState((prev) => ({ ...prev, loading: false }));
    }
  }, [applyServerSnapshot]);

  useEffect(() => {
    void refreshWorkspace();
  }, [refreshWorkspace]);

  const mutate = useCallback(
    (action: string, payload: Record<string, unknown>) => {
      void fetch("/api/workspace/mutate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ action, roleMode: state.roleMode, payload }),
      })
        .then(async (res) => {
          if (!res.ok) return;
          const data = (await res.json()) as Partial<SitePulseState>;
          applyServerSnapshot(data);
        })
        .catch(() => {});
    },
    [applyServerSnapshot, state.roleMode],
  );

  const value: SitePulseContextValue = {
    state,
    setSelectedProjectId: (selectedProjectId) =>
      setState((s) => ({ ...s, selectedProjectId })),
    setRoleMode: (roleMode) => setState((s) => ({ ...s, roleMode })),
    refreshWorkspace,
    toggleEmployeeClock: (employeeId, clockState) =>
      mutate("toggleEmployeeClock", { employeeId, clockState }),
    decideLeave: (id, status, note) => mutate("decideLeave", { id, status, note }),
    addProject: (input) => mutate("addProject", input),
    deleteProject: (projectId) => mutate("deleteProject", { projectId }),
    addBuilding: (projectId, building) =>
      mutate("addBuilding", { projectId, ...building }),
    deleteBuilding: (buildingId) => mutate("deleteBuilding", { buildingId }),
    addTask: (task) => mutate("addTask", task),
    deleteTask: (taskId) => mutate("deleteTask", { taskId }),
    cycleTaskStatus: (id) => mutate("cycleTaskStatus", { id }),
    moveTaskFloor: (id, nextFloor, reason) =>
      mutate("moveTaskFloor", { id, nextFloor, reason }),
    approveFloorBudget: (taskId, extraBudgetUsd) =>
      mutate("approveFloorBudget", { taskId, extraBudgetUsd }),
    approveTaskExtraHours: (taskId, extraHours) =>
      mutate("approveTaskExtraHours", { taskId, extraHours }),
    addEmployee: (emp) => mutate("addEmployee", emp),
    deleteEmployee: (employeeId) => mutate("deleteEmployee", { employeeId }),
    transferEmployeeProject: (employeeId, projectId) =>
      mutate("transferEmployeeProject", { employeeId, projectId }),
    decideCertification: (id, status) =>
      mutate("decideCertification", { id, status }),
    addCertification: (cert) => mutate("addCertification", cert),
    updateInspectionStatus: (id, status, note) =>
      mutate("updateInspectionStatus", { id, status, note }),
    addPermit: (permit) => mutate("addPermit", permit),
    addDailyLog: (log) => mutate("addDailyLog", log),
    addIncident: (inc) => mutate("addIncident", inc),
    updateIncidentStatus: (id, status) =>
      mutate("updateIncidentStatus", { id, status }),
    addTodo: (todo) => mutate("addTodo", todo),
    toggleTodo: (id) => mutate("toggleTodo", { id }),
    deleteTodo: (id) => mutate("deleteTodo", { id }),
    addScheduleEvent: (ev) => mutate("addScheduleEvent", ev),
    deleteScheduleEvent: (id) => mutate("deleteScheduleEvent", { id }),
    addDocument: (doc) => mutate("addDocument", doc),
    deleteDocument: (id) => mutate("deleteDocument", { id }),
    addChecklistTemplate: (tpl) => mutate("addChecklistTemplate", tpl),
    submitForm: (sub) => mutate("submitForm", sub),
    updateEmployeeRate: (employeeId, hourlyRateUsd) =>
      mutate("updateEmployeeRate", { employeeId, hourlyRateUsd }),
    createPayrollRun: (input) => mutate("createPayrollRun", input),
    updatePayrollRunStatus: (id, status) =>
      mutate("updatePayrollRunStatus", { id, status }),
    deletePayrollRun: (id) => mutate("deletePayrollRun", { id }),
    addProjectExpense: (exp) => mutate("addProjectExpense", exp),
    deleteProjectExpense: (id) => mutate("deleteProjectExpense", { id }),
  };

  return (
    <SitePulseContext.Provider value={value}>
      {children}
    </SitePulseContext.Provider>
  );
}

export function useSitePulse() {
  const ctx = useContext(SitePulseContext);
  if (!ctx) throw new Error("useSitePulse must be used inside SitePulseProvider");
  return ctx;
}
