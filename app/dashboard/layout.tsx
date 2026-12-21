"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  BarChart3,
  Bell,
  Building2,
  Calendar,
  CalendarClock,
  CheckSquare,
  ClipboardCheck,
  ClipboardList,
  Clock,
  DollarSign,
  FileBarChart2,
  FileText,
  FileWarning,
  FolderOpen,
  History,
  Home,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShieldCheck,
  Star,
  TrendingUp,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { SitePulseProvider, useSitePulse, type RoleMode } from "@/lib/sitepulse-store";
import { canAccessRoute, roleLabel } from "@/lib/rbac";
import { fetchAuthSession, signOutFromServer, type AuthUser } from "@/lib/auth";

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
};

const MEGA_MENU_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Labor Operations",
    items: [
      { href: "/dashboard", label: "Command Overview", icon: LayoutDashboard },
      { href: "/dashboard/daily-logs", label: "Daily Logs", icon: ClipboardList },
      { href: "/dashboard/reports", label: "Reports", icon: FileBarChart2 },
      { href: "/dashboard/attendance", label: "Live Crew & Time", icon: Clock },
      { href: "/dashboard/building-analytics", label: "Building Analytics", icon: BarChart3 },
      { href: "/dashboard/analytics", label: "Labor Financials", icon: DollarSign },
      { href: "/dashboard/payroll", label: "Payroll", icon: Wallet },
      { href: "/dashboard/profitability", label: "Profitability", icon: TrendingUp },
      { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
    ],
  },
  {
    label: "Projects",
    items: [
      { href: "/dashboard/projects", label: "Projects & Tasks", icon: Building2 },
      { href: "/dashboard/schedule", label: "Schedule", icon: Calendar },
      { href: "/dashboard/todos", label: "To-Do's", icon: CheckSquare },
      { href: "/dashboard/compliance", label: "Permits & Inspections", icon: ShieldCheck },
    ],
  },
  {
    label: "People and Workforce",
    items: [
      { href: "/dashboard/workforce", label: "Directory & Crews", icon: Users },
      { href: "/dashboard/certifications", label: "Certifications", icon: Award },
      { href: "/dashboard/leave", label: "Leave Requests", icon: CalendarClock },
      { href: "/dashboard/settings", label: "Settings", icon: Settings },
    ],
  },
  {
    label: "Evidence",
    items: [
      { href: "/dashboard/documents", label: "Documents", icon: FolderOpen },
      { href: "/dashboard/forms", label: "Forms & Checklists", icon: ClipboardCheck },
      { href: "/dashboard/evidence", label: "Incidents", icon: FileWarning },
      { href: "/dashboard/work-history", label: "Work History", icon: History },
    ],
  },
];

const FUTURE_MODULES = [
  "Bonuses",
  "AI Project Manager",
  "Quality & Rework",
  "Change Orders",
];

const ALL_NAV_ITEMS: NavItem[] = MEGA_MENU_GROUPS.flatMap((g) => g.items);

const DEFAULT_PINNED = [
  "/dashboard",
  "/dashboard/projects",
  "/dashboard/attendance",
  "/dashboard/workforce",
  "/dashboard/compliance",
  "/dashboard/evidence",
  "/dashboard/settings",
];

const PINNED_STORAGE_KEY = "buildops_pinned_modules_v1";

function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { state, setSelectedProjectId, setRoleMode } = useSitePulse();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [pinnedHrefs, setPinnedHrefs] = useState<string[]>(DEFAULT_PINNED);
  const [authChecked, setAuthChecked] = useState(false);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    let active = true;
    void fetchAuthSession().then((session) => {
      if (!active) return;
      if (!session) {
        window.location.assign("/login");
        return;
      }
      setAuthUser(session);
      setRoleMode(session.role);
      setAuthChecked(true);
    });
    try {
      const saved = localStorage.getItem(PINNED_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setPinnedHrefs(parsed.filter((x) => typeof x === "string"));
        }
      }
    } catch {
      // ignore invalid storage
    }
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  useEffect(() => {
    if (!megaMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMegaMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [megaMenuOpen]);

  function togglePin(href: string) {
    setPinnedHrefs((prev) => {
      const exists = prev.includes(href);
      const next = exists ? prev.filter((x) => x !== href) : [...prev, href];
      const safeNext = next.length > 0 ? next : ["/dashboard"];
      try {
        localStorage.setItem(PINNED_STORAGE_KEY, JSON.stringify(safeNext));
      } catch {
        // ignore quota errors
      }
      return safeNext;
    });
  }

  async function handleSignOut() {
    await signOutFromServer();
    window.location.assign("/login");
  }

  if (!authChecked || !authUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFFAF6]">
        <div className="flex items-center gap-3 text-sm font-semibold text-[#DF6111]">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-orange-200 border-t-[#DF6111]" />
          Checking session...
        </div>
      </div>
    );
  }

  const pendingLeaveCount = state.leaveRequests.filter((l) => l.status === "PENDING").length;
  const openIncidentsCount = state.incidents.filter((i) => i.status !== "RESOLVED").length;
  const pendingCertsCount = state.certifications.filter((c) => c.status === "PENDING").length;
  const totalAlerts = pendingLeaveCount + openIncidentsCount + pendingCertsCount;

  const pinnedItems = ALL_NAV_ITEMS.filter(
    (item) => pinnedHrefs.includes(item.href) && canAccessRoute(state.roleMode, item.href),
  );

  // If current route is not pinned, show it as an active indicator in sidebar too
  const activeUnpinnedItem = ALL_NAV_ITEMS.find(
    (item) =>
      item.href === pathname &&
      !pinnedHrefs.includes(item.href) &&
      canAccessRoute(state.roleMode, item.href),
  );

  const renderSidebar = (isCollapsed: boolean) => (
    <div className="flex h-full flex-col bg-white text-slate-700">
      <div
        className={`flex h-16 items-center border-b border-orange-100/80 ${
          isCollapsed ? "justify-center px-2" : "justify-between px-4"
        }`}
      >
        {!isCollapsed && (
          <Link href="/" className="flex min-w-0 items-center gap-2.5 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#DF6111] text-white shadow-sm shadow-orange-600/25">
              <span className="font-serif text-lg font-extrabold leading-none">B</span>
            </div>
            <div className="min-w-0 leading-tight">
              <div className="truncate font-serif text-sm font-bold tracking-tight text-[#DF6111]">
                BuildOps OS
              </div>
              <div className="truncate text-[10px] font-medium text-slate-400">
                Operations System
              </div>
            </div>
          </Link>
        )}
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-label="Toggle sidebar"
          className={`hidden items-center justify-center rounded-xl text-slate-500 transition hover:bg-orange-50 hover:text-[#DF6111] lg:inline-flex ${
            isCollapsed ? "h-10 w-10 border border-orange-100 bg-[#FFFAF6]" : "p-1.5"
          }`}
        >
          {isCollapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>
        {!isCollapsed && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-orange-50 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Quick Mega-Menu Trigger inside Sidebar */}
      <div
        className={`border-b border-orange-100/70 ${
          isCollapsed ? "flex justify-center py-3" : "px-3 py-3"
        }`}
      >
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            setMegaMenuOpen(true);
          }}
          title="All Modules Menu"
          aria-label="All Modules Menu"
          className={`flex items-center justify-center rounded-xl bg-[#DF6111] text-xs font-bold text-white shadow-sm shadow-orange-600/20 transition hover:bg-[#c8550e] ${
            isCollapsed ? "h-10 w-10" : "w-full gap-2 px-3 py-2"
          }`}
        >
          <LayoutGrid className="h-4 w-4 shrink-0" />
          {!isCollapsed && <span>All Modules Menu</span>}
        </button>
      </div>

      {/* Clean Short Pinned Favorites Navigation */}
      <nav className={`flex-1 overflow-y-auto py-4 ${isCollapsed ? "px-2" : "px-3"}`}>
        {!isCollapsed && (
          <div className="mb-2 flex items-center justify-between px-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            <span>Pinned Favorites</span>
            <Star className="h-3 w-3 fill-[#F78C1F] text-[#F78C1F]" />
          </div>
        )}
        <ul className="space-y-1.5">
          {pinnedItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            const badge =
              item.href === "/dashboard/leave" && pendingLeaveCount > 0
                ? pendingLeaveCount
                : item.href === "/dashboard/evidence" && openIncidentsCount > 0
                  ? openIncidentsCount
                  : item.href === "/dashboard/notifications" && totalAlerts > 0
                    ? totalAlerts
                    : null;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  title={isCollapsed ? item.label : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center rounded-xl text-sm font-medium transition ${
                    isCollapsed
                      ? "mx-auto h-10 w-10 justify-center"
                      : "justify-between px-2.5 py-2"
                  } ${
                    active
                      ? "bg-orange-50 font-semibold text-[#DF6111] ring-1 ring-orange-200/80"
                      : "text-slate-600 hover:bg-orange-50/50 hover:text-slate-900"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    {!isCollapsed && <span className="truncate">{item.label}</span>}
                  </span>
                  {!isCollapsed && badge !== null && (
                    <span className="rounded-full bg-[#DF6111]/15 px-2 py-0.5 text-[11px] font-bold text-[#DF6111]">
                      {badge}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        {activeUnpinnedItem && (
          <div className="mt-4 border-t border-orange-100/80 pt-3">
            {!isCollapsed && (
              <div className="mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Current Module
              </div>
            )}
            <Link
              href={activeUnpinnedItem.href}
              title={isCollapsed ? activeUnpinnedItem.label : undefined}
              className={`flex items-center rounded-xl bg-orange-50 text-sm font-semibold text-[#DF6111] ring-1 ring-orange-200/80 ${
                isCollapsed ? "mx-auto h-10 w-10 justify-center" : "justify-between px-2.5 py-2"
              }`}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <activeUnpinnedItem.icon className="h-4 w-4 shrink-0" />
                {!isCollapsed && <span className="truncate">{activeUnpinnedItem.label}</span>}
              </span>
            </Link>
          </div>
        )}
      </nav>

      <div
        className={`border-t border-orange-100/80 ${
          isCollapsed ? "flex justify-center p-3" : "space-y-2 p-3"
        }`}
      >
        <Link
          href="/"
          title="Company Home"
          aria-label="Company Home"
          className={`flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 hover:border-orange-200 hover:bg-orange-50/60 hover:text-[#DF6111] ${
            isCollapsed ? "h-10 w-10" : "w-full gap-2 px-3 py-2"
          }`}
        >
          <Home className="h-4 w-4 shrink-0" />
          {!isCollapsed && <span>Company Home</span>}
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FFFAF6] text-slate-900">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-orange-100/90 bg-white transition-all duration-200 lg:block ${
          collapsed ? "w-[72px]" : "w-64"
        }`}
      >
        <div className="sticky top-0 h-screen">{renderSidebar(collapsed)}</div>
      </aside>

      {/* Mobile Drawer — always expanded full-width */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full w-64 shadow-2xl">{renderSidebar(false)}</div>
        </div>
      )}

      {/* 4-Column Enterprise Mega-Menu Overlay (Pin/Unpin Favorites with Star) */}
      {megaMenuOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/45 p-3 pt-16 backdrop-blur-xs sm:p-6 sm:pt-20">
          <div
            className="fixed inset-0"
            onClick={() => setMegaMenuOpen(false)}
          />
          <div className="relative z-10 max-h-[82vh] w-full max-w-[1240px] overflow-y-auto rounded-3xl border border-orange-100 bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#DF6111]">
                  BuildOps OS Navigation
                </div>
                <h2 className="mt-0.5 text-lg font-bold text-slate-900">
                  All Operations Modules
                </h2>
                <p className="text-xs text-slate-500">
                  Click the star (★) next to any module to pin or unpin it in your left sidebar.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMegaMenuOpen(false)}
                aria-label="Close mega menu"
                className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-orange-50 hover:text-[#DF6111]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
              {MEGA_MENU_GROUPS.map((group) => {
                const visible = group.items.filter((i) =>
                  canAccessRoute(state.roleMode, i.href),
                );
                if (visible.length === 0) return null;
                return (
                  <div key={group.label} className="min-w-0">
                    <div className="mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {group.label}
                    </div>
                    <ul className="space-y-1.5">
                      {visible.map((item) => {
                        const Icon = item.icon;
                        const active = pathname === item.href;
                        const pinned = pinnedHrefs.includes(item.href);
                        return (
                          <li key={item.href} className="flex min-w-0 items-center justify-between gap-2">
                            <Link
                              href={item.href}
                              onClick={() => setMegaMenuOpen(false)}
                              className={`flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm font-medium transition ${
                                active
                                  ? "bg-[#DF6111] font-semibold text-white shadow-xs"
                                  : "text-slate-700 hover:bg-orange-50 hover:text-[#DF6111]"
                              }`}
                            >
                              <Icon className="h-4 w-4 shrink-0" />
                              <span className="truncate">{item.label}</span>
                            </Link>
                            <button
                              type="button"
                              onClick={() => togglePin(item.href)}
                              title={pinned ? "Unpin from sidebar" : "Pin to sidebar"}
                              aria-label={pinned ? `Unpin ${item.label}` : `Pin ${item.label}`}
                              className="shrink-0 rounded-lg p-1.5 text-slate-300 transition hover:bg-orange-50 hover:text-[#F78C1F]"
                            >
                              <Star
                                className={`h-4 w-4 ${
                                  pinned ? "fill-[#F78C1F] text-[#F78C1F]" : ""
                                }`}
                              />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}

              {/* Future Modules Column (matches screenshot) */}
              <div className="border-t border-slate-100 pt-4 sm:border-t-0 sm:pt-0 lg:border-l lg:pl-6">
                <div className="mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Future Modules
                </div>
                <ul className="space-y-2">
                  {FUTURE_MODULES.map((mod) => (
                    <li
                      key={mod}
                      className="flex items-center justify-between rounded-xl px-2.5 py-1.5 text-sm text-slate-400"
                    >
                      <span className="flex items-center gap-2">
                        <FileText className="h-3.5 w-3.5 opacity-60" />
                        <span>{mod}</span>
                      </span>
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Soon
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-orange-100/80 bg-white/90 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-orange-50 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setMegaMenuOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-orange-200 bg-orange-50/70 px-3 py-1.5 text-xs font-bold text-[#DF6111] transition hover:bg-[#DF6111] hover:text-white"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Menu</span>
            </button>

            <select
              aria-label="Active project scope"
              value={state.selectedProjectId}
              onChange={(e) => {
                setSelectedProjectId(e.target.value);
                e.currentTarget.blur();
              }}
              className="max-w-[180px] truncate rounded-xl border border-slate-200 bg-[#FFFAF6] px-3 py-1.5 text-sm font-semibold text-slate-800 outline-none focus-visible:border-[#DF6111] sm:max-w-xs"
            >
              <option value="ALL">All Active Projects ({state.projects.length})</option>
              {state.projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code} — {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/notifications"
              aria-label="Notifications"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-orange-200 hover:bg-orange-50 hover:text-[#DF6111]"
            >
              <Bell className="h-4 w-4" />
              {totalAlerts > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#DF6111] px-1 text-[10px] font-bold text-white">
                  {totalAlerts}
                </span>
              )}
            </Link>

            {authUser.role === "ADMIN" && (
              <select
                aria-label="Role view mode"
                value={state.roleMode}
                onChange={(e) => {
                  setRoleMode(e.target.value as RoleMode);
                  e.currentTarget.blur();
                }}
                className="hidden rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 outline-none focus-visible:border-[#DF6111] sm:block"
              >
                <option value="ADMIN">Admin (Full)</option>
                <option value="MANAGER">Project Manager</option>
                <option value="OPERATOR">Field Operator</option>
              </select>
            )}
            <span className="hidden rounded-xl bg-orange-50 px-2.5 py-1.5 text-xs font-semibold text-[#DF6111] md:inline">
              {authUser.name}
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-xl border border-orange-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-orange-50 hover:text-[#DF6111]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
          {canAccessRoute(state.roleMode, pathname) ? (
            children
          ) : (
            <div className="mx-auto mt-12 max-w-md rounded-2xl border border-orange-200 bg-white p-8 text-center shadow-xs">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-[#DF6111]">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-[#114B5F]">
                Access Restricted
              </h2>
              <p className="mt-1.5 text-sm text-slate-500">
                The <strong>{roleLabel(state.roleMode)}</strong> role does not have permission to
                access this module.
              </p>
              <Link
                href="/dashboard"
                className="mt-5 inline-flex items-center justify-center rounded-xl bg-[#DF6111] px-4 py-2 text-xs font-bold text-white hover:bg-[#c8550e]"
              >
                Return to Command Overview
              </Link>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FFFAF6]">
          <div className="flex items-center gap-3 text-sm font-semibold text-[#DF6111]">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-orange-200 border-t-[#DF6111]" />
            Loading BuildOps OS...
          </div>
        </div>
      }
    >
      <SitePulseProvider>
        <DashboardShell>{children}</DashboardShell>
      </SitePulseProvider>
    </Suspense>
  );
}
