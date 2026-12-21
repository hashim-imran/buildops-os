"use client";

import { useState } from "react";
import { Download } from "lucide-react";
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

export default function FinancialsPage() {
  const { state } = useSitePulse();
  const [viewMode, setViewMode] = useState<"current" | "period">("current");
  const [fromDate, setFromDate] = useState("2026-11-01");
  const [toDate, setToDate] = useState("2026-12-03");

  const projects =
    state.selectedProjectId === "ALL"
      ? state.projects
      : state.projects.filter((p) => p.id === state.selectedProjectId);

  const totalBudget = projects.reduce((acc, p) => acc + p.budgetUsd, 0);
  const totalSpent = projects.reduce((acc, p) => acc + p.spentUsd, 0);
  const totalRemaining = Math.max(0, totalBudget - totalSpent);

  const chartData =
    projects.length === 1
      ? [
          { name: "Start", Budget: 0, Spent: 0, Remaining: projects[0]!.budgetUsd },
          {
            name: projects[0]!.code,
            Budget: projects[0]!.budgetUsd,
            Spent: projects[0]!.spentUsd,
            Remaining: Math.max(0, projects[0]!.budgetUsd - projects[0]!.spentUsd),
          },
        ]
      : projects.map((p) => ({
          name: p.code,
          Budget: p.budgetUsd,
          Spent: p.spentUsd,
          Remaining: Math.max(0, p.budgetUsd - p.spentUsd),
        }));

  function downloadCsv() {
    const header = "project_code,project_name,budget_usd,spent_usd,remaining_usd";
    const rows = projects.map(
      (p) =>
        `${p.code},"${p.name.replace(/"/g, '""')}",${p.budgetUsd},${p.spentUsd},${Math.max(0, p.budgetUsd - p.spentUsd)}`,
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "buildops-os-labor-financials.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#114B5F]">Labor Financials &amp; Reports</h1>
          <p className="text-sm text-slate-500">
            Track project budgets, settled labor spend, and period summaries.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Financial view mode"
            value={viewMode}
            onChange={(e) => setViewMode(e.target.value as "current" | "period")}
            className="rounded-xl border border-orange-200 bg-white px-3 py-2 text-sm font-medium text-[#114B5F]"
          >
            <option value="current">Current Overview</option>
            <option value="period">Selected Period</option>
          </select>
          {viewMode === "current" && (
            <button
              type="button"
              onClick={downloadCsv}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#DF6111] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#c8550e]"
            >
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
          )}
        </div>
      </div>

      {viewMode === "period" && (
        <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-orange-100 bg-white p-4">
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
            From
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-1.5 text-sm text-[#114B5F]"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
            To
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-1.5 text-sm text-[#114B5F]"
            />
          </label>
          <p className="text-xs text-slate-500">
            CSV export is available only in Current Overview. Showing settled period {fromDate} to{" "}
            {toDate}.
          </p>
        </div>
      )}

      <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-xs">
        <h2 className="mb-4 text-base font-bold text-[#114B5F]">
          Project Budget vs Settled Spend (USD)
        </h2>

        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-teal-100 bg-teal-50/50 px-4 py-3">
            <div className="text-xs font-semibold text-[#114B5F]/80">Total Budget</div>
            <div className="mt-0.5 text-xl font-bold text-[#114B5F]">
              ${totalBudget.toLocaleString()}
            </div>
          </div>
          <div className="rounded-xl border border-orange-200/80 bg-orange-50/60 px-4 py-3">
            <div className="text-xs font-semibold text-[#DF6111]">Actual Spend</div>
            <div className="mt-0.5 text-xl font-bold text-[#DF6111]">
              ${totalSpent.toLocaleString()}
            </div>
          </div>
          <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/60 px-4 py-3">
            <div className="text-xs font-semibold text-emerald-700">Remaining</div>
            <div className="mt-0.5 text-xl font-bold text-emerald-700">
              ${totalRemaining.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="h-72 w-full">
          {chartData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-slate-400">
              No project financial data available yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="finBudgetFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#114B5F" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#114B5F" stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="finSpendFill" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#finBudgetFill)"
                />
                <Area
                  type="monotone"
                  dataKey="Spent"
                  stroke="#DF6111"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#finSpendFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
