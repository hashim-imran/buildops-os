"use client";

import React, { useMemo } from "react";
import { Building2, Clock, DollarSign, Layers } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useSitePulse } from "@/lib/sitepulse-store";

export default function BuildingAnalyticsPage() {
  const { state } = useSitePulse();

  const projects = useMemo(
    () =>
      state.selectedProjectId === "ALL"
        ? state.projects
        : state.projects.filter((p) => p.id === state.selectedProjectId),
    [state.projects, state.selectedProjectId],
  );

  const buildingMetrics = useMemo(() => {
    const rows: {
      buildingId: string;
      buildingName: string;
      projectName: string;
      floors: number;
      totalTasks: number;
      doneTasks: number;
      workedHours: number;
      targetHours: number;
      budgetUsd: number;
      spentUsd: number;
      floorBreakdown: {
        floor: string;
        count: number;
        hours: number;
        budgetUsd: number;
        spentUsd: number;
      }[];
    }[] = [];

    for (const proj of projects) {
      for (const bldg of proj.buildings) {
        const bTasks = state.tasks.filter(
          (t) => t.projectId === proj.id && t.buildingId === bldg.id,
        );
        const floorMap = new Map<
          string,
          { count: number; hours: number; budgetUsd: number; spentUsd: number }
        >();
        for (const t of bTasks) {
          const prev = floorMap.get(t.floor) ?? {
            count: 0,
            hours: 0,
            budgetUsd: 0,
            spentUsd: 0,
          };
          floorMap.set(t.floor, {
            count: prev.count + 1,
            hours: prev.hours + t.workedHours,
            budgetUsd: prev.budgetUsd + t.budgetUsd,
            spentUsd: prev.spentUsd + t.spentUsd,
          });
        }
        rows.push({
          buildingId: bldg.id,
          buildingName: bldg.name,
          projectName: proj.name,
          floors: bldg.floors,
          totalTasks: bTasks.length,
          doneTasks: bTasks.filter((t) => t.status === "DONE").length,
          workedHours: bTasks.reduce((s, t) => s + t.workedHours, 0),
          targetHours: bTasks.reduce((s, t) => s + t.targetHours, 0),
          budgetUsd: bTasks.reduce((s, t) => s + t.budgetUsd, 0),
          spentUsd: bTasks.reduce((s, t) => s + t.spentUsd, 0),
          floorBreakdown: Array.from(floorMap.entries()).map(([floor, v]) => ({
            floor,
            ...v,
          })),
        });
      }
    }
    return rows;
  }, [projects, state.tasks]);

  const totalBuildings = buildingMetrics.length;
  const totalFloors = buildingMetrics.reduce((s, b) => s + b.floors, 0);
  const totalWorkedHours = buildingMetrics.reduce((s, b) => s + b.workedHours, 0);
  const totalBudget = buildingMetrics.reduce((s, b) => s + b.budgetUsd, 0);
  const totalSpent = buildingMetrics.reduce((s, b) => s + b.spentUsd, 0);
  const totalRemaining = Math.max(0, totalBudget - totalSpent);

  // 100% real data points for Option B AreaChart:
  // Multiple buildings -> plot per building; single building -> plot its real active floors.
  const chartData =
    buildingMetrics.length > 1
      ? buildingMetrics.map((b) => ({
          name: b.buildingName,
          Budget: b.budgetUsd,
          Spent: b.spentUsd,
        }))
      : buildingMetrics.length === 1
        ? buildingMetrics[0]!.floorBreakdown.length > 0
          ? [
              { name: "Start", Budget: 0, Spent: 0 },
              ...buildingMetrics[0]!.floorBreakdown.map((f) => ({
                name: f.floor,
                Budget: f.budgetUsd,
                Spent: f.spentUsd,
              })),
            ]
          : [
              { name: "Start", Budget: 0, Spent: 0 },
              {
                name: buildingMetrics[0]!.buildingName,
                Budget: buildingMetrics[0]!.budgetUsd,
                Spent: buildingMetrics[0]!.spentUsd,
              },
            ]
        : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Building Analytics</h1>
        <p className="mt-1 text-sm text-slate-500">
          Live building-by-building and floor-by-floor labor hours, budgets, and completion rates.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Active Buildings</span>
            <Building2 className="h-4 w-4 text-[#DF6111]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{totalBuildings}</div>
        </div>
        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Total Tracked Floors</span>
            <Layers className="h-4 w-4 text-[#DF6111]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{totalFloors}</div>
        </div>
        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Worked Hours</span>
            <Clock className="h-4 w-4 text-[#DF6111]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {totalWorkedHours.toLocaleString()}h
          </div>
        </div>
        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Building Labor Spend</span>
            <DollarSign className="h-4 w-4 text-[#DF6111]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-[#DF6111]">
            ${totalSpent.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Option B Chart */}
      <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-xs">
        <h2 className="text-base font-bold text-[#114B5F]">
          Budget vs. Settled Spend by Building
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Real-time building and floor budget allocation vs. actual spend.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-teal-100 bg-teal-50/50 px-4 py-2.5">
            <div className="text-[11px] font-semibold text-[#114B5F]/80">Total Building Budget</div>
            <div className="mt-0.5 text-lg font-bold text-[#114B5F]">
              ${totalBudget.toLocaleString()}
            </div>
          </div>
          <div className="rounded-xl border border-orange-200/80 bg-orange-50/60 px-4 py-2.5">
            <div className="text-[11px] font-semibold text-[#DF6111]">Actual Spend</div>
            <div className="mt-0.5 text-lg font-bold text-[#DF6111]">
              ${totalSpent.toLocaleString()}
            </div>
          </div>
          <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/60 px-4 py-2.5">
            <div className="text-[11px] font-semibold text-emerald-700">Remaining</div>
            <div className="mt-0.5 text-lg font-bold text-emerald-700">
              ${totalRemaining.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="mt-5 h-64 w-full">
          {chartData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-slate-400">
              No building data found for this project scope.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="bldgBudgetFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#114B5F" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#114B5F" stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="bldgSpendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#DF6111" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#DF6111" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1e7df" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#64748b" }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    border: "none",
                    borderRadius: "12px",
                    color: "#ffffff",
                    fontSize: "12px",
                  }}
                  itemStyle={{ color: "#ffffff" }}
                  labelStyle={{ color: "#fdba74", fontWeight: 600 }}
                />
                <Area
                  type="monotone"
                  dataKey="Budget"
                  stroke="#114B5F"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#bldgBudgetFill)"
                />
                <Area
                  type="monotone"
                  dataKey="Spent"
                  stroke="#DF6111"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#bldgSpendFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Building & Floor Cards */}
      <div className="grid gap-5 lg:grid-cols-2">
        {buildingMetrics.map((b) => {
          const pct = b.totalTasks > 0 ? Math.round((b.doneTasks / b.totalTasks) * 100) : 0;
          return (
            <div
              key={b.buildingId}
              className="rounded-2xl border border-orange-100 bg-white p-5 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-[#DF6111]">{b.projectName}</div>
                  <h3 className="text-lg font-bold text-slate-900">{b.buildingName}</h3>
                </div>
                <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-[#DF6111]">
                  {b.floors} Floors
                </span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl bg-[#FFFAF6] p-3">
                  <div className="text-slate-500">Tasks Done</div>
                  <div className="mt-1 text-sm font-bold text-slate-900">
                    {b.doneTasks}/{b.totalTasks} ({pct}%)
                  </div>
                </div>
                <div className="rounded-xl bg-[#FFFAF6] p-3">
                  <div className="text-slate-500">Hours</div>
                  <div className="mt-1 text-sm font-bold text-slate-900">
                    {b.workedHours} / {b.targetHours}h
                  </div>
                </div>
                <div className="rounded-xl bg-[#FFFAF6] p-3">
                  <div className="text-slate-500">Spent / Budget</div>
                  <div className="mt-1 text-sm font-bold text-slate-900">
                    ${b.spentUsd.toLocaleString()} / ${b.budgetUsd.toLocaleString()}
                  </div>
                </div>
              </div>

              {b.floorBreakdown.length > 0 && (
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Active Floors
                  </div>
                  <div className="mt-2 space-y-1.5">
                    {b.floorBreakdown.map((f) => (
                      <div
                        key={f.floor}
                        className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-1.5 text-xs"
                      >
                        <span className="font-semibold text-slate-700">{f.floor}</span>
                        <span className="text-slate-500">
                          {f.count} tasks • {f.hours}h • ${f.spentUsd.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
