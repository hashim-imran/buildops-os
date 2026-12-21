"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Building2,
  CheckCircle2,
  Clock,
  DollarSign,
  FileText,
  ShieldCheck,
  Users,
} from "lucide-react";
import CinematicHero from "@/components/CinematicHero";

const STRUCTURE_CARDS = [
  {
    title: "Structural frame",
    caption: "Multi-story steel, concrete columns, and floor-by-floor task control.",
    image: "/cinema/stage-3-steel.jpg",
    tag: "01 / Frame",
  },
  {
    title: "Finished envelope",
    caption: "Curtain wall glazing, cladding, permits, and municipal sign-off.",
    image: "/cinema/stage-4-envelope.jpg",
    tag: "02 / Envelope",
  },
  {
    title: "Ground & foundation",
    caption: "Site grading, structural footings, and verified crew readiness.",
    image: "/cinema/stage-2-foundation.jpg",
    tag: "03 / Foundation",
  },
];

const PROCESS_STEPS = [
  {
    num: "01",
    title: "Survey the site",
    desc: "We assess soil load, access routes, building blueprints, and safety constraints before crews mobilize.",
  },
  {
    num: "02",
    title: "Set the foundation",
    desc: "Concrete footings, rebar inspections, and crew clock-ins are logged daily with live budget visibility.",
  },
  {
    num: "03",
    title: "Raise the frame",
    desc: "Steel and framing tasks move cleanly across floors while carrying budgets and worked hours intact.",
  },
  {
    num: "04",
    title: "Close the building",
    desc: "Permits, final inspections, daily logs, and handover evidence are verified and archived in one place.",
  },
];

const OPERATIONS_MODULES = [
  {
    icon: Building2,
    title: "Projects & Buildings",
    desc: "Floor-by-floor tasks, work types, and budget carry-over across every active site.",
    href: "/dashboard/projects",
  },
  {
    icon: Clock,
    title: "Live Crew & Time Logs",
    desc: "Instant clock-in, break tracking, shift history, and real-time site attendance.",
    href: "/dashboard/attendance",
  },
  {
    icon: Users,
    title: "Workforce & Leave",
    desc: "Employee directory, crew assignments, leave approvals, and safety certifications.",
    href: "/dashboard/workforce",
  },
  {
    icon: ShieldCheck,
    title: "Permits & Inspections",
    desc: "Track active municipal permits, inspection outcomes, and incident reports.",
    href: "/dashboard/compliance",
  },
  {
    icon: DollarSign,
    title: "Labor Financials",
    desc: "Live budget vs. spend analytics across projects and operational periods.",
    href: "/dashboard/analytics",
  },
  {
    icon: Award,
    title: "Daily Site Logs",
    desc: "Structured weather logs, daily headcount, and field supervisor notes.",
    href: "/dashboard/daily-logs",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "Every floor, crew shift, and inspection status is documented before we even walk onto the site. Zero guesswork at handover.",
    author: "Harpreet Singh",
    role: "Commercial Project Director",
  },
  {
    quote:
      "Moving tasks between floors without losing labor budgets saved our estimating team hours every single week.",
    author: "Elena Rostova",
    role: "Senior Site Superintendent",
  },
  {
    quote:
      "Having permits, crew certifications, and daily logs unified in one system keeps municipal inspectors and owners aligned.",
    author: "Marcus Vance",
    role: "Operations & Safety Lead",
  },
];

const FIELD_NOTES = [
  {
    date: "Field Note 01",
    title: "Why structural framing schedules slip — and how floor-level tracking stops it",
    summary:
      "Breaking commercial towers into building-and-floor work packages keeps framing, electrical, and cleanup crews synchronized.",
  },
  {
    date: "Field Note 02",
    title: "Keeping safety certifications and site permits audit-ready every morning",
    summary:
      "Automated 30-day expiry tracking ensures zero uncertified crew members step onto an active high-rise deck.",
  },
  {
    date: "Field Note 03",
    title: "Live time logs vs. weekly spreadsheets: closing the labor cost gap",
    summary:
      "When supervisors see real-time worked hours against task budgets mid-week, overruns are corrected before Friday payroll.",
  },
];

export default function BuildOpsLandingPage() {
  const structureRef = useRef<HTMLDivElement | null>(null);
  const [structureVisible, setStructureVisible] = useState(false);

  useEffect(() => {
    const el = structureRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setStructureVisible(true);
        }
      },
      { threshold: 0.16 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F5F3EF] text-[#171717] selection:bg-[#DF6111] selection:text-white">
      {/* 1. Scroll-Driven 5-Stage Cinematic Construction Hero */}
      <CinematicHero />

      {/* 2. Architectural "Structure" Showcase (Matches Editorial Off-White Aesthetic) */}
      <section id="structure" className="mx-auto max-w-7xl px-6 py-24 sm:px-10 lg:py-32">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#DF6111]">
              What we build &amp; command
            </p>
            <h2 className="mt-3 font-serif text-5xl font-medium tracking-tight text-stone-950 sm:text-6xl lg:text-7xl">
              Structure
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-stone-600 sm:text-base">
            From open earth to sealed glass curtain walls, BuildOps OS combines disciplined
            field craftsmanship with real-time operational visibility.
          </p>
        </div>

        {/* 3 Large Editorial Photography Cards — Smooth Slow Side Slide-In on Scroll */}
        <div ref={structureRef} className="mt-14 grid gap-6 md:grid-cols-3">
          {STRUCTURE_CARDS.map((card, idx) => (
            <div
              key={card.title}
              style={{
                transitionDelay: structureVisible ? `${idx * 180}ms` : "0ms",
              }}
              className={`group overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm transition-all duration-[1000ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-xl ${
                structureVisible
                  ? "translate-x-0 opacity-100"
                  : "translate-x-24 opacity-0"
              }`}
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-stone-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={card.image}
                  alt={card.title}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <span className="absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1 text-[11px] font-medium tracking-wider text-white backdrop-blur-md">
                  {card.tag}
                </span>
              </div>
              <div className="p-6">
                <h3 className="font-serif text-xl font-semibold text-stone-950">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{card.caption}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Editorial Split Section — "and the work between them" */}
      <section className="border-y border-stone-200/90 bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 sm:px-10 lg:grid-cols-12 lg:py-28">
          <div className="lg:col-span-5">
            <h2 className="font-serif text-4xl font-medium leading-[1.08] tracking-tight text-stone-950 sm:text-5xl">
              and the work between them
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-stone-600 sm:text-base">
              Great buildings are won in the daily handoffs — crew clock-ins, floor transitions,
              permit renewals, and supervisor verification. Our private command portal keeps
              office leadership and field crews on one live record.
            </p>

            <ul className="mt-8 space-y-3.5 text-sm text-stone-800">
              {[
                "Real-time building, floor, and work-type task control",
                "Live crew attendance, clock-in/out logs, and hourly labor spend",
                "Centralized safety certifications, permits, and municipal inspections",
                "Role-based access for Admins, Project Managers, and Site Operators",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#DF6111]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-full bg-[#DF6111] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-orange-600/25 transition hover:bg-[#c8550e]"
              >
                Staff Sign In <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            <div className="overflow-hidden rounded-2xl bg-stone-900 shadow-lg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/cinema/stage-2-foundation.jpg"
                alt="Concrete columns and foundation work"
                className="h-72 w-full object-cover sm:h-96"
              />
            </div>
            <div className="flex flex-col justify-between gap-4">
              <div className="overflow-hidden rounded-2xl bg-stone-900 shadow-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/cinema/stage-5-finished.jpg"
                  alt="Completed commercial building top-down view"
                  className="h-56 w-full object-cover"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-stone-200 bg-[#F5F3EF] p-5">
                  <div className="font-serif text-3xl font-semibold text-stone-950">100%</div>
                  <div className="mt-1 text-xs font-medium uppercase tracking-wider text-stone-500">
                    Documented Sites
                  </div>
                </div>
                <div className="rounded-2xl border border-stone-200 bg-[#F5F3EF] p-5">
                  <div className="font-serif text-3xl font-semibold text-[#DF6111]">24/7</div>
                  <div className="mt-1 text-xs font-medium uppercase tracking-wider text-stone-500">
                    Live Field Control
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. 01 -> 04 Construction Process Grid + Wide Architectural Banner */}
      <section id="process" className="mx-auto max-w-7xl px-6 py-24 sm:px-10 lg:py-32">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#DF6111]">
            Execution Discipline
          </p>
          <h2 className="mt-3 font-serif text-4xl font-medium tracking-tight text-stone-950 sm:text-5xl">
            Four disciplined stages from ground to handover.
          </h2>
        </div>

        <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-stone-200 bg-stone-200 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS_STEPS.map((step) => (
            <div key={step.num} className="flex flex-col justify-between bg-[#F5F3EF] p-7">
              <span className="font-mono text-2xl font-light text-stone-400">{step.num}</span>
              <div className="mt-10">
                <h3 className="font-serif text-xl font-semibold text-stone-950">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-stone-600">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Wide Cinematic Site Banner */}
        <div className="relative mt-8 overflow-hidden rounded-2xl bg-stone-950 shadow-xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/cinema/stage-1-ground.jpg"
            alt="Open commercial construction site at golden hour"
            className="h-64 w-full object-cover opacity-85 sm:h-80 lg:h-[400px]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-end sm:p-10">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F5C451]">
                BuildOps OS Command Platform
              </span>
              <p className="mt-2 font-serif text-2xl font-medium text-white sm:text-3xl">
                Built for supervisors in the field and directors in the office.
              </p>
            </div>
            <Link
              href="/login"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#DF6111] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#c8550e]"
            >
              Access Staff Portal <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Operations Suite Quick-Access Modules */}
      <section id="operations" className="border-t border-stone-200/90 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-24 sm:px-10 lg:py-28">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#DF6111]">
                Inside the Portal
              </p>
              <h2 className="mt-3 font-serif text-4xl font-medium tracking-tight text-stone-950 sm:text-5xl">
                Operations suite
              </h2>
            </div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#DF6111] hover:underline"
            >
              Launch full command dashboard <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {OPERATIONS_MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <Link
                  key={mod.title}
                  href={mod.href}
                  className="group flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-[#FAF9F6] p-6 transition duration-300 hover:border-[#DF6111]/45 hover:bg-white hover:shadow-lg"
                >
                  <div>
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DF6111] text-white shadow-sm shadow-orange-600/20 transition duration-300 group-hover:bg-[#b54909]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-5 font-serif text-xl font-semibold text-stone-950">
                      {mod.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-stone-600">{mod.desc}</p>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-500 transition group-hover:text-[#DF6111]">
                    Open module <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Testimonials + Notes from the Site */}
      <section id="field-notes" className="mx-auto max-w-7xl px-6 py-24 sm:px-10 lg:py-28">
        <div className="grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.author}
              className="flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-7 shadow-sm"
            >
              <p className="text-sm leading-relaxed text-stone-700">&ldquo;{t.quote}&rdquo;</p>
              <div className="mt-6 border-t border-stone-100 pt-4">
                <div className="text-sm font-semibold text-stone-950">{t.author}</div>
                <div className="text-xs text-stone-500">{t.role}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-20">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-serif text-3xl font-medium tracking-tight text-stone-950 sm:text-4xl">
              Notes from the site
            </h2>
            <span className="hidden text-xs font-medium uppercase tracking-[0.2em] text-stone-500 sm:inline">
              BuildOps OS Journal
            </span>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {FIELD_NOTES.map((note) => (
              <div
                key={note.title}
                className="rounded-2xl border border-stone-200/80 bg-white/80 p-6 transition hover:bg-white hover:shadow-md"
              >
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#DF6111]">
                  <FileText className="h-3.5 w-3.5" />
                  {note.date}
                </div>
                <h3 className="mt-3 font-serif text-lg font-semibold leading-snug text-stone-950">
                  {note.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-stone-600">{note.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Dark Architectural Trust Strip & Footer (Matches Video Ending) */}
      <footer className="bg-[#0C0C0E] text-stone-300">
        {/* 3-Column Trust Row */}
        <div className="border-b border-white/10">
          <div className="mx-auto grid max-w-7xl gap-8 px-6 py-16 sm:px-10 md:grid-cols-3">
            <div>
              <h3 className="font-serif text-lg font-semibold text-white">Documented work</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-400">
                Drawings, inspections, permits, and daily site records stay synced from ground
                break to final handover.
              </p>
            </div>
            <div>
              <h3 className="font-serif text-lg font-semibold text-white">Crews who stay</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-400">
                The supervisors and trades who set the foundation stay accountable through
                structural framing and closeout.
              </p>
            </div>
            <div>
              <h3 className="font-serif text-lg font-semibold text-white">
                Private command access
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-400">
                Authorized BuildOps OS staff and subcontractors sign in to manage live jobs,
                attendance, and safety compliance.
              </p>
            </div>
          </div>
        </div>

        {/* Footer Links */}
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:px-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DF6111] text-white">
                <span className="font-serif text-lg font-extrabold leading-none">B</span>
              </span>
              <span className="font-serif text-lg font-semibold text-white">
                BuildOps OS
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-stone-400">
              Precision commercial construction execution, crew operations, and compliance
              command platform.
            </p>
          </div>

          <div className="md:col-span-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Navigation
            </div>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a href="#structure" className="hover:text-white">
                  Structure
                </a>
              </li>
              <li>
                <a href="#process" className="hover:text-white">
                  Process
                </a>
              </li>
              <li>
                <a href="#operations" className="hover:text-white">
                  Operations
                </a>
              </li>
              <li>
                <a href="#field-notes" className="hover:text-white">
                  Field Notes
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Staff Portal
            </div>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/login" className="hover:text-white">
                  Staff Sign In
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-white">
                  Command Overview
                </Link>
              </li>
              <li>
                <Link href="/dashboard/projects" className="hover:text-white">
                  Projects &amp; Tasks
                </Link>
              </li>
              <li>
                <Link href="/dashboard/attendance" className="hover:text-white">
                  Live Crew &amp; Time
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              System
            </div>
            <p className="mt-4 text-xs leading-relaxed text-stone-400">
              Private operations portal for authorized BuildOps OS personnel.
            </p>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-6 text-xs text-stone-500 sm:flex-row sm:px-10">
            <span>© 2026 BuildOps OS. All rights reserved.</span>
            <span>Built for real field execution.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
