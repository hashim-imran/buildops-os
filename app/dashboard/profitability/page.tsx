"use client";

import React, { useMemo, useState } from "react";
import {
  DollarSign,
  Download,
  Percent,
  Plus,
  Receipt,
  Trash2,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useSitePulse, type ProjectExpense } from "@/lib/sitepulse-store";

export default function ProfitabilityPage() {
  const { state, addProjectExpense, deleteProjectExpense } = useSitePulse();
  const pid = state.selectedProjectId;
  const canManage = state.roleMode === "ADMIN" || state.roleMode === "MANAGER";

  const scopedProjects = useMemo(
    () => (pid === "ALL" ? state.projects : state.projects.filter((p) => p.id === pid)),
    [state.projects, pid],
  );

  const scopedExpenses = useMemo(
    () =>
      pid === "ALL"
        ? state.projectExpenses
        : state.projectExpenses.filter((e) => e.projectId === pid),
    [state.projectExpenses, pid],
  );

  const [expProjectId, setExpProjectId] = useState(scopedProjects[0]?.id ?? "");
  const [category, setCategory] = useState<ProjectExpense["category"]>("MATERIAL");
  const [description, setDescription] = useState("");
  const [amountUsd, setAmountUsd] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const projectRows = useMemo(() => {
    return scopedProjects.map((p) => {
      const pExpenses = state.projectExpenses.filter((e) => e.projectId === p.id);
      const nonLaborCost = pExpenses.reduce((s, e) => s + e.amountUsd, 0);
      const laborCost = p.spentUsd;
      const totalCost = Math.round((laborCost + nonLaborCost) * 100) / 100;
      const netProfit = Math.round((p.budgetUsd - totalCost) * 100) / 100;
      const marginPct =
        p.budgetUsd > 0 ? Math.round((netProfit / p.budgetUsd) * 1000) / 10 : 0;
      const health: "HEALTHY" | "AT_RISK" | "LOSS" =
        netProfit < 0 ? "LOSS" : marginPct < 20 ? "AT_RISK" : "HEALTHY";

      return {
        id: p.id,
        code: p.code,
        name: p.name,
        contractValue: p.budgetUsd,
        laborCost,
        nonLaborCost,
        totalCost,
        netProfit,
        marginPct,
        health,
      };
    });
  }, [scopedProjects, state.projectExpenses]);

  const totalContract = projectRows.reduce((s, r) => s + r.contractValue, 0);
  const totalCosts = projectRows.reduce((s, r) => s + r.totalCost, 0);
  const totalNetProfit = totalContract - totalCosts;
  const overallMargin =
    totalContract > 0 ? Math.round((totalNetProfit / totalContract) * 1000) / 10 : 0;

  const chartData =
    projectRows.length === 1
      ? [
          {
            name: "Contract",
            Revenue: projectRows[0]!.contractValue,
            Cost: 0,
            Profit: projectRows[0]!.contractValue,
          },
          {
            name: projectRows[0]!.code,
            Revenue: projectRows[0]!.contractValue,
            Cost: projectRows[0]!.totalCost,
            Profit: Math.max(0, projectRows[0]!.netProfit),
          },
        ]
      : projectRows.map((r) => ({
          name: r.code,
          Revenue: r.contractValue,
          Cost: r.totalCost,
          Profit: Math.max(0, r.netProfit),
        }));

  function handleAddExpense(e: React.FormEvent) {
    e.preventDefault();
    const targetPid =
      (expProjectId && scopedProjects.some((p) => p.id === expProjectId)
        ? expProjectId
        : scopedProjects[0]?.id) ?? "";
    const parsed = Number(amountUsd);
    if (!targetPid || !description.trim() || !parsed || parsed <= 0) return;

    addProjectExpense({
      projectId: targetPid,
      category,
      description: description.trim(),
      amountUsd: parsed,
      date: date || new Date().toISOString().slice(0, 10),
    });
    setDescription("");
    setAmountUsd("");
  }

  function handleExportCsv() {
    const headers = [
      "Project Code",
      "Project Name",
      "Contract Value ($)",
      "Labor Cost ($)",
      "Material & Site Expenses ($)",
      "Total Cost ($)",
      "Net Profit ($)",
      "Margin (%)",
      "Status",
    ];
    const escape = (v: string | number) => `"${String(v).replaceAll('"', '""')}"`;
    const rows = projectRows.map((r) => [
      r.code,
      r.name,
      r.contractValue,
      r.laborCost,
      r.nonLaborCost,
      r.totalCost,
      r.netProfit,
      `${r.marginPct}%`,
      r.health,
    ]);
    const csv = [headers.map(escape).join(","), ...rows.map((r) => r.map(escape).join(","))].join(
      "\n",
    );
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `buildops-os-profitability-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const projectCodeOf = (projectId: string) =>
    state.projects.find((p) => p.id === projectId)?.code ?? "Project";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#114B5F]">Project Profitability</h1>
          <p className="mt-1 text-sm text-slate-500">
            Real-time contract value vs. labor, material, equipment, and subcontractor costs with
            live net profit margins.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#DF6111] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#c8550e]"
        >
          <Download className="h-3.5 w-3.5" /> Export Profitability CSV
        </button>
      </div>

      {/* Top 4 Executive KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Total Contract Value</span>
            <DollarSign className="h-4 w-4 text-[#114B5F]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-[#114B5F]">
            ${totalContract.toLocaleString()}
          </div>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Total Costs (Labor + Site)</span>
            <Receipt className="h-4 w-4 text-[#DF6111]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-[#DF6111]">
            ${totalCosts.toLocaleString()}
          </div>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Net Profit</span>
            <TrendingUp
              className={`h-4 w-4 ${totalNetProfit >= 0 ? "text-emerald-600" : "text-red-600"}`}
            />
          </div>
          <div
            className={`mt-2 text-2xl font-bold ${
              totalNetProfit >= 0 ? "text-emerald-700" : "text-red-600"
            }`}
          >
            ${totalNetProfit.toLocaleString()}
          </div>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Average Profit Margin</span>
            <Percent className="h-4 w-4 text-[#DF6111]" />
          </div>
          <div
            className={`mt-2 text-2xl font-bold ${
              overallMargin >= 20
                ? "text-emerald-700"
                : overallMargin >= 0
                  ? "text-amber-600"
                  : "text-red-600"
            }`}
          >
            {overallMargin}%
          </div>
        </div>
      </div>

      {/* Option B Smooth Gradient Area Chart */}
      <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-xs">
        <h2 className="text-base font-bold text-[#114B5F]">
          Contract Value vs. Total Cost &amp; Net Profit
        </h2>
        <p className="text-xs text-slate-500">
          Deep Teal = Contract Value • Burnt Orange = Total Cost • Emerald = Net Profit
        </p>

        <div className="mt-4 h-64 w-full">
          {chartData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-slate-400">
              Create a project to view profitability analytics.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="profRevFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#114B5F" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#114B5F" stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="profCostFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#DF6111" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#DF6111" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="profNetFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0.02} />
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
                  dataKey="Revenue"
                  stroke="#114B5F"
                  strokeWidth={2}
                  fill="url(#profRevFill)"
                />
                <Area
                  type="monotone"
                  dataKey="Cost"
                  stroke="#DF6111"
                  strokeWidth={2.5}
                  fill="url(#profCostFill)"
                />
                <Area
                  type="monotone"
                  dataKey="Profit"
                  stroke="#059669"
                  strokeWidth={2}
                  fill="url(#profNetFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Project-by-Project Profitability Table */}
      <div className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-xs">
        <div className="border-b border-orange-100/80 px-5 py-3.5 text-sm font-bold text-[#114B5F]">
          Project Margin Breakdown ({projectRows.length})
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-[#FFFAF6] text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Project</th>
                <th className="px-4 py-3">Contract Value</th>
                <th className="px-4 py-3">Labor Cost</th>
                <th className="px-4 py-3">Material &amp; Site</th>
                <th className="px-4 py-3">Net Profit</th>
                <th className="px-4 py-3">Margin</th>
                <th className="px-4 py-3">Health</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {projectRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-xs text-slate-400">
                    No active projects found.
                  </td>
                </tr>
              ) : (
                projectRows.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3 font-semibold text-[#114B5F]">
                      {r.code} — {r.name}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      ${r.contractValue.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-slate-700">${r.laborCost.toLocaleString()}</td>
                    <td className="px-4 py-3 text-slate-700">
                      ${r.nonLaborCost.toLocaleString()}
                    </td>
                    <td
                      className={`px-4 py-3 font-bold ${
                        r.netProfit >= 0 ? "text-emerald-700" : "text-red-600"
                      }`}
                    >
                      ${r.netProfit.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-800">{r.marginPct}%</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          r.health === "HEALTHY"
                            ? "bg-emerald-50 text-emerald-700"
                            : r.health === "AT_RISK"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-red-50 text-red-600"
                        }`}
                      >
                        {r.health.replace("_", " ")}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Material / Equipment / Subcontractor Expense */}
      <div className="space-y-4 rounded-2xl border border-orange-100 bg-white p-5 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-[#114B5F]">
            Material, Equipment &amp; Subcontractor Expenses ({scopedExpenses.length})
          </h2>
          <p className="text-xs text-slate-500">
            Log non-labor site costs to calculate exact real-world net profit per project.
          </p>
        </div>

        {canManage && scopedProjects.length > 0 && (
          <form
            onSubmit={handleAddExpense}
            className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-6"
          >
            <select
              value={
                expProjectId && scopedProjects.some((p) => p.id === expProjectId)
                  ? expProjectId
                  : (scopedProjects[0]?.id ?? "")
              }
              onChange={(e) => setExpProjectId(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-[#114B5F]"
            >
              {scopedProjects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code} — {p.name}
                </option>
              ))}
            </select>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ProjectExpense["category"])}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-[#114B5F]"
            >
              <option value="MATERIAL">Material</option>
              <option value="EQUIPMENT">Equipment</option>
              <option value="SUBCONTRACTOR">Subcontractor</option>
              <option value="OTHER">Other</option>
            </select>

            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Expense description (e.g., Steel beams delivery)"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#DF6111] focus:outline-none lg:col-span-2"
            />

            <input
              type="number"
              required
              min={1}
              value={amountUsd}
              onChange={(e) => setAmountUsd(e.target.value)}
              placeholder="Amount ($)"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#DF6111] focus:outline-none"
            />

            <div className="flex gap-1.5">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-2 py-2 text-xs text-[#114B5F]"
              />
              <button
                type="submit"
                className="inline-flex shrink-0 items-center justify-center gap-1 rounded-xl bg-[#DF6111] px-3 py-2 text-xs font-bold text-white hover:bg-[#c8550e]"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
          </form>
        )}

        <div className="space-y-2">
          {scopedExpenses.length === 0 ? (
            <div className="rounded-xl bg-[#FFFAF6] p-6 text-center text-xs text-slate-400">
              No material or equipment expenses recorded yet.
            </div>
          ) : (
            scopedExpenses.map((exp) => (
              <div
                key={exp.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-[#FFFAF6] px-4 py-2.5 text-xs"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-bold text-[#DF6111]">
                    {exp.category}
                  </span>
                  <span className="font-semibold text-[#114B5F]">{exp.description}</span>
                  <span className="text-slate-400">
                    • {projectCodeOf(exp.projectId)} • {exp.date}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-[#DF6111]">
                    ${exp.amountUsd.toLocaleString()}
                  </span>
                  {canManage && (
                    <button
                      type="button"
                      onClick={() => deleteProjectExpense(exp.id)}
                      title="Delete expense"
                      aria-label={`Delete expense ${exp.description}`}
                      className="rounded-lg p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
