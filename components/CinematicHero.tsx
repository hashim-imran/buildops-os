"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight, Menu, X } from "lucide-react";

type Chapter = {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  image: string;
  align: "center" | "left" | "right" | "finale";
};

const CHAPTERS: Chapter[] = [
  {
    id: "ground",
    tag: "BuildOps OS",
    title: "Built from open ground.",
    subtitle:
      "A construction operations platform and field execution team built for sites that demand precision from day one.",
    image: "/cinema/stage-1-ground.jpg",
    align: "center",
  },
  {
    id: "foundation",
    tag: "01 — The ground",
    title: "The site comes first.",
    subtitle:
      "We read the load, the access, and the crew readiness before a single line of concrete or steel goes up.",
    image: "/cinema/stage-2-foundation.jpg",
    align: "left",
  },
  {
    id: "steel",
    tag: "02 — The frame",
    title: "Steel set with care.",
    subtitle:
      "Every floor, building, and work type tracked with live labor budgets and verified crew hours.",
    image: "/cinema/stage-3-steel.jpg",
    align: "right",
  },
  {
    id: "envelope",
    tag: "03 — The envelope",
    title: "Closed against the dust.",
    subtitle:
      "Active permits, municipal inspections, and daily site logs sealed together as the structure closes in.",
    image: "/cinema/stage-4-envelope.jpg",
    align: "right",
  },
  {
    id: "delivery",
    tag: "04 — The team",
    title: "Bring us the site.",
    subtitle:
      "Tell us what you need to build. We plan the crews, track the floors, and see every milestone through.",
    image: "/cinema/stage-5-finished.jpg",
    align: "finale",
  },
];

function clamp(v: number, min = 0, max = 1) {
  return Math.max(min, Math.min(max, v));
}

export default function CinematicHero() {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [pastHero, setPastHero] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = clamp(-rect.top / scrollable, 0, 1);
      setProgress(raw);
      setPastHero(rect.bottom <= 88);
    };

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const totalStages = CHAPTERS.length;
  const scaled = progress * (totalStages - 1);
  const activeIndex = Math.round(scaled);

  function scrollToStage(index: number) {
    const el = sectionRef.current;
    if (!el) return;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetY = el.offsetTop + (index / (totalStages - 1)) * scrollable;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  }

  return (
    <>
      {/* Floating Editorial Glass Pill Navbar */}
      <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6">
        <div
          className={`mx-auto flex max-w-7xl items-center justify-between rounded-full border px-3 py-2 backdrop-blur-xl transition-all duration-300 sm:px-5 ${
            pastHero
              ? "border-stone-200/90 bg-white/90 text-stone-900 shadow-lg shadow-stone-900/5"
              : "border-white/15 bg-black/35 text-white shadow-lg shadow-black/25"
          }`}
        >
          {/* Brand */}
          <Link href="/" className="flex shrink-0 items-center gap-2 pl-0.5 sm:gap-2.5 sm:pl-1">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#DF6111] text-white shadow-sm shadow-orange-600/40">
              <span className="font-serif text-base font-extrabold leading-none">B</span>
            </span>
            <span className="whitespace-nowrap text-sm font-semibold tracking-tight sm:text-[15px]">
              BuildOps OS
            </span>
          </Link>

          {/* Center Pill Links */}
          <nav
            className={`hidden items-center gap-1 rounded-full px-2 py-1 text-xs font-medium md:flex ${
              pastHero ? "bg-stone-100/90 text-stone-700" : "bg-white/10 text-white/85"
            }`}
          >
            {[
              { href: "#structure", label: "Structure" },
              { href: "#process", label: "Process" },
              { href: "#operations", label: "Operations" },
              { href: "#field-notes", label: "Field Notes" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-full px-3.5 py-1.5 transition ${
                  pastHero
                    ? "hover:bg-white hover:text-stone-950"
                    : "hover:bg-white/15 hover:text-white"
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right Auth & Dashboard CTAs */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Desktop secondary Sign in */}
            <Link
              href="/login"
              className={`hidden whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition sm:inline-flex ${
                pastHero
                  ? "text-stone-700 hover:bg-stone-100 hover:text-stone-950"
                  : "text-white/90 hover:bg-white/15 hover:text-white"
              }`}
            >
              Sign in
            </Link>
            {/* Mobile single primary Sign in pill (never wraps) */}
            <Link
              href="/login"
              className="inline-flex whitespace-nowrap items-center gap-1 rounded-full bg-[#DF6111] px-3.5 py-1.5 text-xs font-semibold text-white shadow-md shadow-orange-600/30 transition hover:bg-[#c8550e] sm:hidden"
            >
              Sign in <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            {/* Desktop primary Dashboard pill */}
            <Link
              href="/dashboard"
              className="hidden whitespace-nowrap items-center gap-1.5 rounded-full bg-[#DF6111] px-4 py-2 text-xs font-semibold text-white shadow-md shadow-orange-600/30 transition hover:bg-[#c8550e] sm:inline-flex"
            >
              Dashboard <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full md:hidden ${
                pastHero ? "text-stone-800 hover:bg-stone-100" : "text-white hover:bg-white/15"
              }`}
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="mx-auto mt-2 max-w-7xl rounded-2xl border border-white/15 bg-stone-950/95 p-3 text-white shadow-2xl backdrop-blur-xl md:hidden">
            <div className="flex flex-col gap-1 text-sm font-medium">
              {[
                { href: "#structure", label: "Structure" },
                { href: "#process", label: "Process" },
                { href: "#operations", label: "Operations" },
                { href: "#field-notes", label: "Field Notes" },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-white/85 hover:bg-white/10 hover:text-white"
                >
                  {item.label}
                </a>
              ))}
              <div className="mt-2 border-t border-white/10 pt-2">
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between rounded-xl bg-white/10 px-3 py-2.5 text-sm font-semibold text-white hover:bg-[#DF6111]"
                >
                  Open Dashboard <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Scroll-Driven 5-Stage Cinematic Construction Sequence */}
      <section
        ref={sectionRef}
        className="relative h-[440vh] w-full bg-[#09090B]"
        aria-label="Cinematic construction sequence"
      >
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          {/* Layered Full-Bleed Architectural Scenes */}
          {CHAPTERS.map((chapter, idx) => {
            const dist = Math.abs(scaled - idx);
            const opacity = clamp(1 - dist * 1.15, 0, 1);
            const localProgress = clamp(scaled - idx + 0.5, 0, 1);
            const scale = 1.03 + localProgress * 0.09;
            const translateY = (scaled - idx) * -22;

            return (
              <div
                key={chapter.id}
                className="pointer-events-none absolute inset-0 will-change-transform"
                style={{
                  opacity,
                  zIndex: idx + 1,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={chapter.image}
                  alt={chapter.title}
                  className="h-full w-full object-cover object-center"
                  style={{
                    transform: `scale(${scale.toFixed(4)}) translate3d(0, ${translateY.toFixed(1)}px, 0)`,
                  }}
                />
                {/* Cinematic Film Vignette + Contrast Gradient */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/25 to-black/75" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_35%,rgba(0,0,0,0.6)_100%)]" />
              </div>
            );
          })}

          {/* Active Chapter Editorial Overlay */}
          <div className="relative z-20 mx-auto flex h-full max-w-7xl flex-col justify-center px-6 sm:px-10">
            {CHAPTERS.map((chapter, idx) => {
              const dist = Math.abs(scaled - idx);
              const opacity = clamp(1.38 - dist * 2.1, 0, 1);
              const yOffset = (scaled - idx) * -28;
              const isInteractive = opacity > 0.35;

              const alignmentClasses =
                chapter.align === "center"
                  ? "mx-auto max-w-3xl text-center items-center"
                  : chapter.align === "left"
                    ? "mr-auto max-w-xl text-left items-start"
                    : chapter.align === "right"
                      ? "ml-auto max-w-xl text-left items-start"
                      : "mx-auto max-w-2xl text-center items-center";

              return (
                <div
                  key={chapter.id}
                  className={`absolute inset-x-6 flex flex-col sm:inset-x-10 ${alignmentClasses} ${
                    isInteractive ? "pointer-events-auto" : "pointer-events-none"
                  }`}
                  style={{
                    opacity,
                    transform: `translate3d(0, ${yOffset.toFixed(1)}px, 0)`,
                  }}
                >
                  <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.22em] text-[#F5C451]">
                    <span className="h-px w-6 bg-[#DF6111]" />
                    {chapter.tag}
                  </span>

                  <h1 className="mt-4 font-serif text-4xl font-semibold leading-[1.06] tracking-tight text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.65)] sm:text-6xl lg:text-[68px]">
                    {chapter.title}
                  </h1>

                  <p className="mt-4 max-w-xl text-sm leading-relaxed text-stone-100/95 drop-shadow-[0_1px_10px_rgba(0,0,0,0.65)] sm:mt-5 sm:text-base lg:text-lg">
                    {chapter.subtitle}
                  </p>

                  {chapter.align === "finale" && (
                    <div className="mt-7 flex flex-wrap items-center justify-center gap-3 sm:mt-8">
                      <Link
                        href="/login"
                        className="inline-flex items-center gap-2 rounded-full bg-[#DF6111] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-orange-600/40 transition hover:bg-[#c8550e]"
                      >
                        Staff Sign In <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right-Edge Chapter Navigator */}
          <div className="absolute right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 sm:flex">
            {CHAPTERS.map((chapter, idx) => {
              const active = activeIndex === idx;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => scrollToStage(idx)}
                  className="group flex items-center gap-2.5 text-right"
                  aria-label={`Jump to ${chapter.title}`}
                >
                  <span
                    className={`text-[10px] font-semibold uppercase tracking-[0.18em] transition-all ${
                      active
                        ? "translate-x-0 text-white opacity-100"
                        : "translate-x-2 text-white/60 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <span
                    className={`block rounded-full transition-all duration-300 ${
                      active
                        ? "h-7 w-1.5 bg-[#DF6111] shadow-[0_0_12px_rgba(223,97,17,0.8)]"
                        : "h-2 w-1.5 bg-white/35 group-hover:bg-white/75"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Bottom Scroll Cue + Live Progress Bar */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex flex-col">
            <div className="mx-auto mb-6 flex w-full max-w-7xl items-center justify-end px-6 text-[11px] font-medium uppercase tracking-[0.2em] text-white/65 sm:px-10">
              <span
                className="inline-flex items-center gap-1.5 transition-opacity duration-300"
                style={{ opacity: progress < 0.85 ? 1 : 0 }}
              >
                Scroll to build <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#F78C1F]" />
              </span>
            </div>
            <div className="h-[3px] w-full bg-white/10">
              <div
                className="h-full bg-gradient-to-r from-[#DF6111] via-[#F78C1F] to-[#F5C451] transition-[width] duration-75"
                style={{ width: `${(progress * 100).toFixed(2)}%` }}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
