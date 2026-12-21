"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  LayoutDashboard,
  Layers3,
  Menu,
  MonitorSmartphone,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  X,
  Zap,
} from "lucide-react";

import DashboardPreview from "@/app/components/landing/DashboardPreview";

const features = [
  {
    icon: Users,
    title: "Employee Management",
    description:
      "Organize employee profiles, roles, departments, and workforce information through one intuitive workspace.",
    href: "/dashboard?tab=employees",
  },
  {
    icon: CalendarDays,
    title: "Attendance Tracking",
    description:
      "Keep daily attendance organized with a clear, streamlined experience built for modern teams.",
    href: "/dashboard/attendance",
  },
  {
    icon: Building2,
    title: "Department Management",
    description:
      "Structure your organization and maintain visibility across every department.",
    href: "/dashboard/departments",
  },
  {
    icon: BarChart3,
    title: "Workforce Analytics",
    description:
      "Explore meaningful workforce insights through elegant dashboards and visual reporting.",
    href: "/dashboard/analytics",
  },
  {
    icon: LayoutDashboard,
    title: "Unified Dashboard",
    description:
      "Bring essential workforce activity, team information, and operational insights into one view.",
    href: "/dashboard",
  },
  {
    icon: Layers3,
    title: "Workspace Hub",
    description:
      "Navigate your workforce management tools from a beautifully connected workspace.",
    href: "/dashboard/workspace",
  },
];

const benefits = [
  {
    icon: Zap,
    title: "Move Faster",
    description:
      "Find the information you need without switching between disconnected tools.",
  },
  {
    icon: Target,
    title: "Stay Focused",
    description:
      "A thoughtfully organized interface keeps important work front and center.",
  },
  {
    icon: MonitorSmartphone,
    title: "Work Anywhere",
    description:
      "Enjoy a responsive experience designed for desktop, tablet, and mobile screens.",
  },
  {
    icon: ShieldCheck,
    title: "Stay Organized",
    description:
      "Keep workforce information structured and easy to manage in one place.",
  },
];

const showcaseTabs = [
  {
    id: "employees",
    label: "Employees",
    icon: Users,
    title: "Your people, beautifully organized.",
    description:
      "View team members, explore employee details, and manage workforce information from a centralized interface.",
    href: "/dashboard?tab=employees",
    stat: "Team Directory",
    rows: [
      ["Sarah Johnson", "Product Designer", "Active"],
      ["Michael Chen", "Software Engineer", "Active"],
      ["Emily Wilson", "HR Manager", "Active"],
    ],
  },
  {
    id: "attendance",
    label: "Attendance",
    icon: CalendarDays,
    title: "Every workday, clearly tracked.",
    description:
      "Explore attendance records through a simple interface that keeps daily activity easy to understand.",
    href: "/dashboard/attendance",
    stat: "Daily Attendance",
    rows: [
      ["Monday", "Attendance Record", "Present"],
      ["Tuesday", "Attendance Record", "Present"],
      ["Wednesday", "Attendance Record", "Present"],
    ],
  },
  {
    id: "analytics",
    label: "Analytics",
    icon: BarChart3,
    title: "Turn information into clarity.",
    description:
      "Understand workforce trends through visual insights and an easy-to-navigate analytics experience.",
    href: "/dashboard/analytics",
    stat: "Workforce Insights",
    rows: [
      ["Workforce", "Employee Overview", "Insights"],
      ["Departments", "Team Distribution", "Insights"],
      ["Attendance", "Activity Overview", "Insights"],
    ],
  },
] as const;

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] =
    useState<(typeof showcaseTabs)[number]["id"]>("employees");

  const activeShowcase =
    showcaseTabs.find((tab) => tab.id === activeTab) ??
    showcaseTabs[0];

  return (
    <div className="min-h-screen min-w-0 overflow-x-clip bg-white text-slate-900">
      {/* Navbar */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#100d0c]/85 backdrop-blur-2xl">
        <nav className="mx-auto flex h-19 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link
            href="/home"
            className="flex items-center gap-3"
            aria-label="BuildOps Home"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF6B00] text-lg font-black text-white shadow-[0_0_25px_rgba(255,107,0,0.35)]">
              G
            </div>

            <div>
              <span className="block text-lg font-black tracking-tight text-white">
                BuildOps
              </span>
              <span className="block text-[10px] tracking-[0.13em] text-white/45">
                ENTERPRISE SUITE
              </span>
            </div>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <a
              href="#features"
              className="text-sm text-white/65 transition hover:text-white"
            >
              Features
            </a>
            <a
              href="#showcase"
              className="text-sm text-white/65 transition hover:text-white"
            >
              Product
            </a>
            <a
              href="#benefits"
              className="text-sm text-white/65 transition hover:text-white"
            >
              Benefits
            </a>
          </div>

          <Link
            href="/dashboard"
            className="hidden items-center gap-2 rounded-xl bg-[#FF6B00] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#e86100] md:inline-flex"
          >
            Launch Dashboard
            <ArrowUpRight size={16} />
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="rounded-xl border border-white/15 p-2.5 text-white md:hidden"
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </nav>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden border-t border-white/10 bg-[#100d0c] md:hidden"
            >
              <div className="flex flex-col gap-1 px-5 py-5">
                {[
                  ["Features", "#features"],
                  ["Product", "#showcase"],
                  ["Benefits", "#benefits"],
                ].map(([label, href]) => (
                  <a
                    key={href}
                    href={href}
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg px-3 py-3 text-sm text-white/75 hover:bg-white/5"
                  >
                    {label}
                  </a>
                ))}

                <Link
                  href="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-[#FF6B00] px-5 py-3 font-bold text-white"
                >
                  Launch Dashboard <ArrowRight size={17} />
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-[#100d0c] px-5 pb-24 pt-39 text-white sm:px-8 sm:pt-44">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <motion.div
            animate={{
              x: ["-8%", "12%", "-8%"],
              y: ["-8%", "9%", "-8%"],
              scale: [1, 1.15, 1],
            }}
            transition={{
              duration: 18,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute -left-50 top-0 h-125 w-125 rounded-full bg-[#FF6B00]/18 blur-[110px]"
          />

          <motion.div
            animate={{
              x: ["10%", "-12%", "10%"],
              y: ["8%", "-10%", "8%"],
              scale: [1.1, 1, 1.1],
            }}
            transition={{
              duration: 22,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute -right-50 top-20 h-150 w-150 rounded-full bg-orange-500/12 blur-[130px]"
          />

          <div
            className="absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,107,0,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,107,0,0.12) 1px, transparent 1px)",
              backgroundSize: "70px 70px",
              maskImage:
                "linear-gradient(to bottom, black, transparent 85%)",
            }}
          />
        </div>

        <div className="relative mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="mx-auto mb-7 flex w-fit items-center gap-2 rounded-full border border-orange-400/25 bg-orange-500/10 px-4 py-2 text-xs font-semibold tracking-wide text-orange-200"
          >
            <Sparkles size={14} />
            THE MODERN WORKFORCE EXPERIENCE
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="mx-auto max-w-5xl text-center text-5xl font-black leading-[1.09] tracking-[-0.055em] sm:text-6xl lg:text-[82px]"
          >
            Your People.
            <br />
            Your Operations.
            <br />
            <span className="bg-linear-to-r from-[#FF6B00] via-[#ff9b45] to-[#ffd0a3] bg-clip-text text-transparent">
              One Powerful Platform.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.35 }}
            className="mx-auto mt-8 max-w-2xl text-center text-base leading-8 text-white/55 sm:text-lg"
          >
            Bring employees, attendance, departments, and workforce
            insights together in one beautifully connected management
            experience.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.55 }}
            className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <Link
              href="/dashboard"
              className="flex w-full items-center justify-center gap-3 rounded-2xl bg-[#FF6B00] px-8 py-4 text-sm font-bold text-white shadow-[0_15px_45px_rgba(255,107,0,0.3)] transition hover:-translate-y-1 hover:bg-[#e86100] sm:w-auto"
            >
              Launch Interactive Demo
              <ArrowRight size={18} />
            </Link>

            <a
              href="#showcase"
              className="flex w-full items-center justify-center gap-3 rounded-2xl border border-white/20 bg-white/5 px-8 py-4 text-sm font-semibold text-white transition hover:bg-white/10 sm:w-auto"
            >
              Explore the Platform
              <ChevronRight size={18} />
            </a>
          </motion.div>

          <div className="mt-20">
            <DashboardPreview />
          </div>

          <p className="mt-12 text-center text-xs text-white/35">
            Dashboard preview uses illustrative sample information.
            Explore the interactive modules for the working demo.
          </p>
        </div>
      </section>

      {/* Value Strip */}
      <section className="border-b border-slate-100 bg-white px-5 py-9 sm:px-8">
        <div className="mx-auto grid max-w-6xl gap-6 text-center sm:grid-cols-3">
          {[
            ["One Connected Workspace", "Everything in its place"],
            ["Designed for Clarity", "Less clutter, more focus"],
            ["Built for Modern Teams", "Responsive by design"],
          ].map(([title, subtitle]) => (
            <div key={title}>
              <p className="text-sm font-bold text-slate-900">{title}</p>
              <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="scroll-mt-24 bg-[#fffaf6] px-5 py-25 sm:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-orange-100 px-4 py-2 text-xs font-bold tracking-widest text-[#e86100]">
              <Sparkles size={14} />
              PLATFORM FEATURES
            </div>

            <h2 className="text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
              Everything your workforce
              <br className="hidden sm:block" /> needs to stay connected.
            </h2>

            <p className="mt-6 text-base leading-8 text-slate-500">
              Discover a thoughtfully designed set of tools that makes
              everyday workforce management feel effortless.
            </p>
          </div>

          <div className="mt-15 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, delay: index * 0.06 }}
              >
                <Link
                  href={feature.href}
                  className="group flex h-full flex-col rounded-3xl border border-orange-100 bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-orange-300 hover:shadow-[0_25px_70px_rgba(255,107,0,0.1)]"
                >
                  <div className="mb-7 flex h-13 w-13 items-center justify-center rounded-2xl bg-orange-50 text-[#FF6B00] transition group-hover:bg-[#FF6B00] group-hover:text-white">
                    <feature.icon size={24} />
                  </div>

                  <h3 className="text-xl font-bold text-slate-950">
                    {feature.title}
                  </h3>

                  <p className="mt-4 flex-1 text-sm leading-7 text-slate-500">
                    {feature.description}
                  </p>

                  <div className="mt-7 flex items-center gap-2 text-sm font-bold text-[#e86100]">
                    Explore Module
                    <ArrowUpRight
                      size={17}
                      className="transition group-hover:translate-x-1 group-hover:-translate-y-1"
                    />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Product Showcase */}
      <section
        id="showcase"
        className="scroll-mt-24 bg-white px-5 py-25 sm:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center">
            <span className="text-xs font-bold tracking-[0.2em] text-[#FF6B00]">
              INSIDE THE PLATFORM
            </span>

            <h2 className="mt-5 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
              A closer look at BuildOps.
            </h2>

            <p className="mt-5 text-base leading-8 text-slate-500">
              Explore the different experiences that bring your
              organization together.
            </p>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
            {showcaseTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition ${
                  activeTab === tab.id
                    ? "bg-[#FF6B00] text-white shadow-lg shadow-orange-500/20"
                    : "border border-slate-200 bg-white text-slate-500 hover:border-orange-200 hover:text-[#FF6B00]"
                }`}
              >
                <tab.icon size={17} />
                {tab.label}
              </button>
            ))}
          </div>

          <div className="mt-10 overflow-hidden rounded-4xl border border-orange-100 bg-[#fffaf6] shadow-[0_25px_90px_rgba(70,30,10,0.07)]">
            <div className="grid lg:grid-cols-2">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeShowcase.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-col justify-center p-8 sm:p-12"
                >
                  <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 text-[#FF6B00]">
                    <activeShowcase.icon size={27} />
                  </div>

                  <p className="text-xs font-bold tracking-widest text-[#FF6B00]">
                    {activeShowcase.stat.toUpperCase()}
                  </p>

                  <h3 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                    {activeShowcase.title}
                  </h3>

                  <p className="mt-6 max-w-md text-sm leading-8 text-slate-500">
                    {activeShowcase.description}
                  </p>

                  <Link
                    href={activeShowcase.href}
                    className="mt-8 flex w-fit items-center gap-2 rounded-xl bg-[#FF6B00] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#e86100]"
                  >
                    Open Real Module
                    <ArrowUpRight size={17} />
                  </Link>
                </motion.div>
              </AnimatePresence>

              <div className="min-w-0 bg-[#170f0b] p-5 sm:p-9">
                <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#211610] shadow-2xl">
                  <div className="flex items-center gap-2 border-b border-white/10 px-5 py-4">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
                    <span className="ml-auto text-[10px] text-white/35">
                      BuildOps PREVIEW
                    </span>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeShowcase.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.25 }}
                      className="p-5 sm:p-7"
                    >
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-[#FF6B00]/15 p-3 text-[#FF6B00]">
                          <activeShowcase.icon size={20} />
                        </div>

                        <div>
                          <p className="font-bold text-white">
                            {activeShowcase.label} Overview
                          </p>
                          <p className="mt-1 text-xs text-white/40">
                            Illustrative preview
                          </p>
                        </div>
                      </div>

                      <div className="mt-8 space-y-3">
                        {activeShowcase.rows.map((row, index) => (
                          <motion.div
                            key={row[0]}
                            initial={{ opacity: 0, x: 15 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.08 }}
                            className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-white/8 bg-white/5 p-4"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-white">
                                {row[0]}
                              </p>
                              <p className="mt-1 truncate text-[11px] text-white/40">
                                {row[1]}
                              </p>
                            </div>

                            <span className="shrink-0 rounded-full bg-orange-500/12 px-3 py-1 text-[10px] font-semibold text-orange-300">
                              {row[2]}
                            </span>
                          </motion.div>
                        ))}
                      </div>

                      <div className="mt-7 grid grid-cols-7 items-end gap-2">
                        {[44, 65, 52, 82, 63, 91, 75].map(
                          (value, index) => (
                            <motion.div
                              key={index}
                              initial={{ height: 0 }}
                              whileInView={{ height: value }}
                              viewport={{ once: true }}
                              transition={{
                                delay: index * 0.06,
                                duration: 0.55,
                              }}
                              className={`rounded-t-md ${
                                index === 5
                                  ? "bg-[#FF6B00]"
                                  : "bg-orange-500/25"
                              }`}
                            />
                          )
                        )}
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <p className="mt-5 text-center text-xs text-white/35">
                  Sample visuals for demonstration purposes.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section
        id="benefits"
        className="scroll-mt-24 bg-[#fffaf6] px-5 py-25 sm:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-orange-100 px-4 py-2 text-xs font-bold text-[#e86100]">
                <CheckCircle2 size={15} />
                WHY BuildOps
              </div>

              <h2 className="max-w-xl text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
                Less complexity.
                <br />
                <span className="text-[#FF6B00]">
                  More possibilities.
                </span>
              </h2>

              <p className="mt-6 max-w-lg text-base leading-8 text-slate-500">
                Great workforce tools should feel clear, intuitive,
                and enjoyable to use. BuildOps brings that philosophy
                into every screen.
              </p>

              <Link
                href="/dashboard/workspace"
                className="mt-8 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-6 py-4 text-sm font-bold text-white transition hover:bg-[#FF6B00]"
              >
                Explore Workspace
                <ArrowRight size={18} />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {benefits.map((benefit, index) => (
                <motion.div
                  key={benefit.title}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.08 }}
                  className="rounded-2xl border border-orange-100 bg-white p-7 shadow-sm"
                >
                  <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-[#FF6B00]">
                    <benefit.icon size={22} />
                  </div>

                  <h3 className="text-base font-bold text-slate-950">
                    {benefit.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {benefit.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative isolate overflow-hidden bg-[#100d0c] px-5 py-30 text-center text-white sm:px-8">
        <motion.div
          animate={{
            x: [-100, 100, -100],
            y: [-30, 30, -30],
          }}
          transition={{
            duration: 17,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="pointer-events-none absolute left-1/4 top-0 h-95 w-95 rounded-full bg-[#FF6B00]/20 blur-[110px]"
        />

        <motion.div
          animate={{
            x: [100, -100, 100],
            y: [30, -30, 30],
          }}
          transition={{
            duration: 21,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="pointer-events-none absolute bottom-0 right-1/4 h-90 w-90 rounded-full bg-orange-500/15 blur-[110px]"
        />

        <div className="relative mx-auto max-w-4xl">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-orange-400/25 bg-orange-500/10 px-4 py-2 text-xs font-bold tracking-widest text-orange-200">
            <Sparkles size={15} />
            YOUR NEXT WORKSPACE
          </div>

          <h2 className="text-4xl font-black leading-tight tracking-tight sm:text-6xl">
            See What a Smarter
            <br />
            <span className="text-[#FF6B00]">
              Workspace Feels Like.
            </span>
          </h2>

          <p className="mx-auto mt-7 max-w-xl text-base leading-8 text-white/50">
            Experience a modern approach to workforce management,
            designed to make everyday work simpler and more connected.
          </p>

          <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FF6B00] px-8 py-4 text-sm font-bold text-white transition hover:bg-[#e86100]"
            >
              Launch Interactive Demo
              <ArrowRight size={18} />
            </Link>

            <Link
              href="/dashboard/workspace"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/20 px-8 py-4 text-sm font-bold text-white transition hover:bg-white/10"
            >
              Browse All Modules
              <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0c0b0b] px-5 py-12 text-white sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div>
            <Link
              href="/home"
              className="flex items-center gap-3"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF6B00] font-black text-white">
                G
              </div>
              <span className="text-lg font-black">BuildOps</span>
            </Link>

            <p className="mt-4 max-w-sm text-xs leading-6 text-white/40">
              A modern frontend workforce management experience
              built for clarity, organization, and better workflows.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-white/50">
            <Link href="/" className="hover:text-white">
              Introduction
            </Link>
            <Link href="/dashboard" className="hover:text-white">
              Dashboard
            </Link>
            <Link
              href="/dashboard/workspace"
              className="hover:text-white"
            >
              Workspace
            </Link>
          </div>
        </div>

        <div className="mx-auto mt-10 max-w-7xl border-t border-white/10 pt-6 text-xs text-white/30">
          © 2026 BuildOps. Designed for modern workforce experiences.
        </div>
      </footer>
    </div>
  );
}