"use client";

import { useState } from "react";
import {
  Bell,
  Building,
  Check,
  Copy,
  KeyRound,
  Plus,
  Shield,
  Trash2,
} from "lucide-react";

type SettingsTab = "company" | "notifications" | "tokens" | "security";

type ApiToken = {
  id: string;
  name: string;
  scopes: string[];
  expires: string;
  createdAt: string;
  preview: string;
};

const AVAILABLE_SCOPES = [
  "projects:read",
  "tasks:read",
  "people:read",
  "time:read",
  "reports:read",
  "compliance:read",
];

export default function RedesignedSettingsPage() {
  const [tab, setTab] = useState<SettingsTab>("company");
  const [companyName, setCompanyName] = useState("BuildOps OS");
  const [timezone, setTimezone] = useState("America/Toronto");
  const [currency, setCurrency] = useState("USD");
  const [savedBanner, setSavedBanner] = useState(false);

  const [notifCertExpiry, setNotifCertExpiry] = useState(true);
  const [notifLeaveQueue, setNotifLeaveQueue] = useState(true);
  const [notifSafetyHigh, setNotifSafetyHigh] = useState(true);
  const [notifDailyDigest, setNotifDailyDigest] = useState(false);

  const [tokens, setTokens] = useState<ApiToken[]>([
    {
      id: "tok-1",
      name: "BI Reporting Connector",
      scopes: ["projects:read", "reports:read"],
      expires: "In 90 days",
      createdAt: "2026-11-20",
      preview: "sp_live_••••8a4f",
    },
  ]);
  const [tokenName, setTokenName] = useState("");
  const [tokenExpiry, setTokenExpiry] = useState("In 90 days");
  const [selectedScopes, setSelectedScopes] = useState<string[]>(["projects:read"]);
  const [justCreatedSecret, setJustCreatedSecret] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  function saveCompany(e: React.FormEvent) {
    e.preventDefault();
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 2500);
  }

  function toggleScope(scope: string) {
    setSelectedScopes((prev) =>
      prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope],
    );
  }

  function createToken(e: React.FormEvent) {
    e.preventDefault();
    if (!tokenName.trim() || selectedScopes.length === 0) return;
    const rawSecret = `sp_live_${Math.random().toString(36).slice(2, 10)}${Math.random().toString(36).slice(2, 10)}`;
    setTokens((prev) => [
      {
        id: `tok-${Date.now()}`,
        name: tokenName.trim(),
        scopes: [...selectedScopes],
        expires: tokenExpiry,
        createdAt: new Date().toISOString().slice(0, 10),
        preview: `${rawSecret.slice(0, 8)}••••${rawSecret.slice(-4)}`,
      },
      ...prev,
    ]);
    setJustCreatedSecret(rawSecret);
    setTokenName("");
    setCopied(false);
  }

  function revokeToken(id: string) {
    setTokens((prev) => prev.filter((t) => t.id !== id));
  }

  const tabs: { id: SettingsTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "company", label: "Company Profile", icon: Building },
    { id: "notifications", label: "Alert Rules", icon: Bell },
    { id: "tokens", label: "Read-Only API Keys", icon: KeyRound },
    { id: "security", label: "Role Matrix", icon: Shield },
  ];

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-bold text-[#FF6B00]">
          Workspace Control Center
        </span>
        <h1 className="mt-2 text-2xl font-bold text-zinc-950">Settings</h1>
        <p className="text-sm text-zinc-500">
          Configure company defaults, operational alert rules, read-only integrations, and role boundaries.
        </p>
      </div>

      {/* Horizontal Pill Tabs (completely different from old settings) */}
      <div className="flex flex-wrap gap-2 border-b border-zinc-200 pb-3">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                active
                  ? "bg-[#FF6B00] text-white shadow-sm shadow-orange-500/25"
                  : "border border-zinc-200 bg-white text-zinc-700 hover:border-orange-300"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {savedBanner && (
        <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-xs font-semibold text-orange-800">
          Workspace settings saved locally.
        </div>
      )}

      {tab === "company" && (
        <form
          onSubmit={saveCompany}
          className="max-w-2xl space-y-5 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs"
        >
          <h2 className="text-base font-bold text-zinc-900">Company & Regional Defaults</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-zinc-600 sm:col-span-2">
              Company Name
              <input
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="rounded-xl border border-zinc-200 px-3 py-2 text-sm font-normal text-zinc-900 focus:border-[#FF6B00] focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-zinc-600">
              Company Timezone
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="rounded-xl border border-zinc-200 px-3 py-2 text-sm font-normal text-zinc-900"
              >
                <option value="America/Toronto">America/Toronto (EST/EDT)</option>
                <option value="America/Vancouver">America/Vancouver (PST/PDT)</option>
                <option value="Asia/Karachi">Asia/Karachi (PKT)</option>
                <option value="UTC">UTC</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-zinc-600">
              Accounting Currency
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="rounded-xl border border-zinc-200 px-3 py-2 text-sm font-normal text-zinc-900"
              >
                <option value="USD">USD ($)</option>
                <option value="CAD">CAD ($)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </label>
          </div>
          <button
            type="submit"
            className="rounded-xl bg-[#FF6B00] px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-600"
          >
            Save Changes
          </button>
        </form>
      )}

      {tab === "notifications" && (
        <div className="max-w-2xl space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-zinc-900">Operational Alert Rules</h2>
          {[
            {
              label: "30-Day Certification Expiry Alerts",
              desc: "Notify supervisors before worker safety credentials expire.",
              checked: notifCertExpiry,
              set: setNotifCertExpiry,
            },
            {
              label: "Pending Leave Approval Digest",
              desc: "Highlight unreviewed time-off requests in the sidebar badge.",
              checked: notifLeaveQueue,
              set: setNotifLeaveQueue,
            },
            {
              label: "High-Severity Safety Incident Escalation",
              desc: "Flag HIGH severity site incidents immediately on Command Overview.",
              checked: notifSafetyHigh,
              set: setNotifSafetyHigh,
            },
            {
              label: "Daily End-of-Shift Summary",
              desc: "Compile headcount, open tasks, and daily log status at 18:00.",
              checked: notifDailyDigest,
              set: setNotifDailyDigest,
            },
          ].map((item) => (
            <label
              key={item.label}
              className="flex items-start justify-between gap-4 rounded-xl border border-zinc-100 bg-[#FFFAF6]/60 p-4"
            >
              <div>
                <div className="text-sm font-bold text-zinc-900">{item.label}</div>
                <div className="text-xs text-zinc-500">{item.desc}</div>
              </div>
              <input
                type="checkbox"
                checked={item.checked}
                onChange={(e) => item.set(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#FF6B00]"
              />
            </label>
          ))}
        </div>
      )}

      {tab === "tokens" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <form
            onSubmit={createToken}
            className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs"
          >
            <div>
              <h2 className="text-base font-bold text-zinc-900">Create Read-Only API Key</h2>
              <p className="text-xs text-zinc-500">
                Scoped strictly to read-only reporting endpoints. Shown once upon creation.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                value={tokenName}
                onChange={(e) => setTokenName(e.target.value)}
                placeholder="Key name (e.g., PowerBI Sync)"
                className="rounded-xl border border-zinc-200 px-3 py-2 text-sm"
              />
              <select
                value={tokenExpiry}
                onChange={(e) => setTokenExpiry(e.target.value)}
                className="rounded-xl border border-zinc-200 px-3 py-2 text-sm"
              >
                <option value="In 30 days">In 30 days</option>
                <option value="In 90 days">In 90 days</option>
                <option value="In 180 days">In 180 days</option>
              </select>
            </div>
            <div className="space-y-2">
              <div className="text-xs font-semibold text-zinc-600">Scopes</div>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_SCOPES.map((s) => {
                  const on = selectedScopes.includes(s);
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => toggleScope(s)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                        on
                          ? "bg-orange-100 text-[#FF6B00] ring-1 ring-orange-300"
                          : "border border-zinc-200 bg-zinc-50 text-zinc-600"
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>
            <button
              type="submit"
              disabled={!tokenName.trim() || selectedScopes.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF6B00] px-4 py-2 text-sm font-bold text-white disabled:opacity-40"
            >
              <Plus className="h-4 w-4" /> Generate Read-Only Key
            </button>

            {justCreatedSecret && (
              <div className="rounded-xl border border-orange-200 bg-orange-50 p-3 text-xs">
                <div className="font-bold text-orange-900">Copy this key now (shown once):</div>
                <div className="mt-1.5 flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 font-mono text-[11px] text-zinc-800">
                  <span className="truncate">{justCreatedSecret}</span>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(justCreatedSecret);
                      setCopied(true);
                    }}
                    className="inline-flex shrink-0 items-center gap-1 font-sans font-bold text-[#FF6B00]"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>
            )}
          </form>

          <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
            <h2 className="text-base font-bold text-zinc-900">Active Keys ({tokens.length})</h2>
            {tokens.map((t) => (
              <div
                key={t.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-zinc-100 bg-zinc-50 p-3.5"
              >
                <div>
                  <div className="text-sm font-bold text-zinc-900">{t.name}</div>
                  <div className="font-mono text-xs text-zinc-500">
                    {t.preview} • {t.expires}
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {t.scopes.map((sc) => (
                      <span
                        key={sc}
                        className="rounded-md bg-white px-2 py-0.5 text-[10px] font-semibold text-zinc-600 ring-1 ring-zinc-200"
                      >
                        {sc}
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => revokeToken(t.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Revoke
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "security" && (
        <div className="overflow-x-auto rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
          <h2 className="mb-4 text-base font-bold text-zinc-900">Role Permission Matrix</h2>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-100 text-xs uppercase text-zinc-500">
              <tr>
                <th className="py-2 pr-4">Capability</th>
                <th className="py-2 pr-4">Admin</th>
                <th className="py-2 pr-4">Project Manager</th>
                <th className="py-2">Field Operator</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-xs">
              {[
                ["Company-wide Financials & CSV", "Full", "Assigned Projects", "Denied"],
                ["Leave Request Approve / Reject", "Full", "Assigned Crew", "Read-Only"],
                ["Audited Password Resets", "Full", "Denied", "Denied"],
                ["Permits & Inspections", "Full", "Assigned Projects", "Denied"],
                ["Projects, Buildings & Tasks", "Full", "Assigned Projects", "Granted Buildings Only"],
              ].map(([cap, a, m, o]) => (
                <tr key={cap}>
                  <td className="py-3 pr-4 font-semibold text-zinc-900">{cap}</td>
                  <td className="py-3 pr-4 text-orange-600 font-semibold">{a}</td>
                  <td className="py-3 pr-4 text-zinc-700">{m}</td>
                  <td className="py-3 text-zinc-500">{o}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
