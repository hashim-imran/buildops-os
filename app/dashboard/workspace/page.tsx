"use client";

import Link from "next/link";
import { motion } from "motion/react";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Building2,
  CalendarDays,
  CheckCircle2,
  LayoutDashboard,
  Settings,
  Sparkles,
  Users,
  Workflow,
  Zap,
} from "lucide-react";

const modules = [
  {
    title: "Dashboard Overview",
    description:
      "Get a clear overview of your workforce, employee status, and essential business activity.",
    icon: LayoutDashboard,
    href: "/dashboard",
    label: "Workspace Overview",
    number: "01",
  },
  {
    title: "Employee Management",
    description:
      "Organize employee profiles, manage roles, update information, and explore your team directory.",
    icon: Users,
    href: "/dashboard?tab=employees",
    label: "People & Teams",
    number: "02",
  },
  {
    title: "Attendance Management",
    description:
      "Track daily attendance, review records, and keep workforce activity beautifully organized.",
    icon: CalendarDays,
    href: "/dashboard/attendance",
    label: "Daily Operations",
    number: "03",
  },
  {
    title: "Department Management",
    description:
      "Structure your organization, manage departments, and maintain clarity across teams.",
    icon: Building2,
    href: "/dashboard/departments",
    label: "Organization",
    number: "04",
  },
  {
    title: "Workforce Analytics",
    description:
      "Explore workforce insights, department distribution, and attendance trends through visual reports.",
    icon: BarChart3,
    href: "/dashboard/analytics",
    label: "Business Insights",
    number: "05",
  },
  {
    title: "Workspace Settings",
    description:
      "Personalize company information, configure workspace preferences, and manage notification options.",
    icon: Settings,
    href: "/dashboard/settings",
    label: "Configuration",
    number: "06",
  },
];

const highlights = [
  {
    icon: Workflow,
    title: "Connected Experience",
    description:
      "Every workforce tool in one thoughtfully organized destination.",
  },
  {
    icon: Zap,
    title: "Built for Efficiency",
    description:
      "Move between important tasks through clear and simple navigation.",
  },
  {
    icon: CheckCircle2,
    title: "Designed for Clarity",
    description:
      "Focus on what matters with clean layouts and intuitive workflows.",
  },
];

export default function WorkspacePage() {
  return (
    <div className="min-h-screen min-w-0 overflow-x-clip bg-[#fffaf6] text-slate-950">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-orange-100 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href="/home"
            className="flex min-w-0 items-center gap-3"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FF6B00] text-xl font-black text-white shadow-lg shadow-orange-500/20">
              G
            </div>

            <div className="min-w-0">
              <p className="text-lg font-black tracking-tight">
                BuildOps
                <span className="text-[#FF6B00]">.</span>
              </p>

              <p className="truncate text-[10px] tracking-wide text-slate-400">
                ENTERPRISE WORKSPACE
              </p>
            </div>
          </Link>

          <Link
            href="/dashboard"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-orange-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-orange-50 hover:text-[#FF6B00] sm:px-5 sm:text-sm"
          >
            <ArrowLeft size={16} />
            <span className="hidden sm:inline">
              Back to Dashboard
            </span>
            <span className="sm:hidden">Dashboard</span>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative isolate overflow-hidden px-4 pb-20 pt-24 sm:px-6 sm:pt-28">
        {/* Animated Background */}
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <motion.div
            animate={{
              x: [-70, 110, -70],
              y: [-35, 70, -35],
              scale: [1, 1.15, 1],
            }}
            transition={{
              duration: 18,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute -left-35 top-0 h-90 w-90 rounded-full bg-orange-200/55 blur-[100px] sm:h-125 sm:w-125"
          />

          <motion.div
            animate={{
              x: [90, -90, 90],
              y: [45, -60, 45],
              scale: [1.1, 1, 1.1],
            }}
            transition={{
              duration: 22,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute -right-35 top-20 h-100 w-100 rounded-full bg-orange-100/80 blur-[110px] sm:h-140 sm:w-140"
          />

          <div
            className="absolute inset-0 opacity-50"
            style={{
              backgroundImage:
                "radial-gradient(rgba(255,107,0,0.16) 1px, transparent 1px)",
              backgroundSize: "28px 28px",
              maskImage:
                "linear-gradient(to bottom, black, transparent 90%)",
            }}
          />
        </div>

        <div className="mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mx-auto mb-7 flex w-fit items-center gap-2 rounded-full border border-orange-200 bg-white/80 px-4 py-2 text-xs font-bold tracking-wide text-[#e86100] shadow-sm"
          >
            <Sparkles size={15} />
            THE BuildOps WORKSPACE
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="mx-auto max-w-5xl text-center text-5xl font-black leading-[1.1] tracking-[-0.055em] text-slate-950 sm:text-6xl lg:text-[78px]"
          >
            Manage Smarter.
            <br />
            Grow Together.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="mx-auto mt-7 max-w-2xl text-center text-base leading-8 text-slate-500 sm:text-lg"
          >
            One beautifully connected workspace for your people,
            operations, and business insights. Explore every BuildOps
            module from a single destination.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="mt-9 flex flex-col justify-center gap-3 sm:flex-row"
          >
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FF6B00] px-7 py-4 text-sm font-bold text-white shadow-[0_15px_40px_rgba(255,107,0,0.25)] transition hover:-translate-y-1 hover:bg-[#e86100]"
            >
              Open Dashboard
              <ArrowRight size={18} />
            </Link>

            <a
              href="#modules"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-orange-200 bg-white px-7 py-4 text-sm font-bold text-slate-700 transition hover:border-orange-300 hover:bg-orange-50"
            >
              Explore Modules
              <ArrowUpRight size={18} />
            </a>
          </motion.div>
        </div>
      </section>

      {/* Highlights */}
      <section className="border-y border-orange-100 bg-white px-4 py-10 sm:px-6">
        <div className="mx-auto grid max-w-7xl gap-7 md:grid-cols-3">
          {highlights.map((highlight) => (
            <div
              key={highlight.title}
              className="flex items-start gap-4"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#FF6B00]">
                <highlight.icon size={22} />
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-950">
                  {highlight.title}
                </h3>

                <p className="mt-2 text-xs leading-6 text-slate-500">
                  {highlight.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Modules */}
      <section
        id="modules"
        className="scroll-mt-24 px-4 py-24 sm:px-6"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-5">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-orange-100 px-4 py-2 text-xs font-bold tracking-widest text-[#e86100]">
                <LayoutDashboard size={14} />
                EXPLORE THE PLATFORM
              </div>

              <h2 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                Your tools. One workspace.
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-7 text-slate-500">
                Choose a module to explore the BuildOps workforce
                management experience.
              </p>
            </div>

            <span className="rounded-full border border-orange-200 bg-white px-4 py-2 text-xs font-bold text-orange-700">
              06 Connected Modules
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {modules.map((module, index) => (
              <motion.div
                key={module.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.55,
                  delay: index * 0.07,
                }}
              >
                <Link
                  href={module.href}
                  className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-3xl border border-orange-100 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-orange-300 hover:shadow-[0_25px_70px_rgba(255,107,0,0.12)]"
                >
                  <div className="absolute right-0 top-0 h-35 w-35 rounded-bl-full bg-orange-50/70 transition group-hover:bg-orange-100/70" />

                  <div className="relative flex items-start justify-between gap-3">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-[#FF6B00] transition duration-300 group-hover:bg-[#FF6B00] group-hover:text-white">
                      <module.icon size={26} />
                    </div>

                    <span className="text-sm font-black text-orange-200">
                      {module.number}
                    </span>
                  </div>

                  <p className="relative mt-8 text-[11px] font-bold uppercase tracking-[0.16em] text-[#FF6B00]">
                    {module.label}
                  </p>

                  <h3 className="relative mt-3 text-xl font-bold text-slate-950">
                    {module.title}
                  </h3>

                  <p className="relative mt-4 flex-1 text-sm leading-7 text-slate-500">
                    {module.description}
                  </p>

                  <div className="relative mt-8 flex items-center justify-between border-t border-orange-100 pt-5">
                    <span className="text-sm font-bold text-[#e86100]">
                      Open Module
                    </span>

                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-50 text-[#FF6B00] transition group-hover:bg-[#FF6B00] group-hover:text-white">
                      <ArrowUpRight size={19} />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="px-4 pb-24 sm:px-6">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-4xl bg-[#170f0b] px-6 py-16 text-center text-white sm:px-12 sm:py-20">
          <div className="pointer-events-none absolute -left-20 top-0 h-75 w-75 rounded-full bg-[#FF6B00]/20 blur-[100px]" />
          <div className="pointer-events-none absolute -right-20 bottom-0 h-75 w-75 rounded-full bg-orange-500/15 blur-[100px]" />

          <div className="relative">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-400/25 bg-orange-500/10 px-4 py-2 text-xs font-bold text-orange-200">
              <Sparkles size={15} />
              READY TO EXPLORE?
            </div>

            <h2 className="text-3xl font-black tracking-tight sm:text-5xl">
              A smarter way to
              <br />
              manage your workforce.
            </h2>

            <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-white/55">
              Discover the BuildOps interactive frontend demo and
              explore a more connected workforce experience.
            </p>

            <Link
              href="/dashboard"
              className="mt-9 inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FF6B00] px-8 py-4 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition hover:bg-[#e86100]"
            >
              Launch Dashboard
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-orange-100 bg-white px-4 py-9 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-slate-400">
            © 2026 BuildOps · Enterprise Workforce Management
          </p>

          <div className="flex items-center gap-5 text-xs font-semibold">
            <Link
              href="/home"
              className="text-slate-500 transition hover:text-[#FF6B00]"
            >
              Website
            </Link>

            <Link
              href="/dashboard"
              className="text-slate-500 transition hover:text-[#FF6B00]"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}