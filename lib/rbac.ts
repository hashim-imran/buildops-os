import type { RoleMode } from "./sitepulse-store";

const ROUTE_ACCESS: Record<string, readonly RoleMode[]> = {
  "/dashboard": ["ADMIN", "MANAGER", "OPERATOR"],
  "/dashboard/attendance": ["ADMIN", "MANAGER", "OPERATOR"],
  "/dashboard/daily-logs": ["ADMIN", "MANAGER", "OPERATOR"],
  "/dashboard/projects": ["ADMIN", "MANAGER", "OPERATOR"],
  "/dashboard/evidence": ["ADMIN", "MANAGER", "OPERATOR"],
  "/dashboard/analytics": ["ADMIN", "MANAGER"],
  "/dashboard/compliance": ["ADMIN", "MANAGER"],
  "/dashboard/workforce": ["ADMIN", "MANAGER"],
  "/dashboard/leave": ["ADMIN", "MANAGER"],
  "/dashboard/certifications": ["ADMIN", "MANAGER"],
  "/dashboard/building-analytics": ["ADMIN", "MANAGER"],
  "/dashboard/reports": ["ADMIN", "MANAGER"],
  "/dashboard/notifications": ["ADMIN", "MANAGER", "OPERATOR"],
  "/dashboard/schedule": ["ADMIN", "MANAGER", "OPERATOR"],
  "/dashboard/todos": ["ADMIN", "MANAGER", "OPERATOR"],
  "/dashboard/documents": ["ADMIN", "MANAGER", "OPERATOR"],
  "/dashboard/forms": ["ADMIN", "MANAGER", "OPERATOR"],
  "/dashboard/work-history": ["ADMIN", "MANAGER", "OPERATOR"],
  "/dashboard/payroll": ["ADMIN"],
  "/dashboard/profitability": ["ADMIN", "MANAGER"],
  "/dashboard/settings": ["ADMIN"],
};

export function canAccessRoute(role: RoleMode, pathname: string): boolean {
  const exact = ROUTE_ACCESS[pathname];
  if (exact) return exact.includes(role);
  const match = Object.keys(ROUTE_ACCESS)
    .filter((route) => route !== "/dashboard" && pathname.startsWith(route))
    .sort((a, b) => b.length - a.length)[0];
  if (match) return ROUTE_ACCESS[match].includes(role);
  return true;
}

export function canViewFinancials(role: RoleMode): boolean {
  return role === "ADMIN" || role === "MANAGER";
}

export function roleLabel(role: RoleMode): string {
  if (role === "ADMIN") return "Admin (Full)";
  if (role === "MANAGER") return "Project Manager";
  return "Field Operator";
}
