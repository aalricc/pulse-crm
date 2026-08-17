"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Building2,
  CheckSquare,
  Kanban,
  MessageSquare,
  Settings2,
  Users,
} from "lucide-react";

const capabilities = [
  {
    icon: Users,
    title: "Customers & companies",
    copy: "One profile for every contact — history, notes, tags, and next follow-up in the same place.",
  },
  {
    icon: MessageSquare,
    title: "Interaction timeline",
    copy: "Log a call, email, or meeting in seconds. Everything lands on the customer timeline automatically.",
  },
  {
    icon: CheckSquare,
    title: "Tasks that don’t slip",
    copy: "Assign follow-ups with due dates and priorities. Overdue work is impossible to miss.",
  },
  {
    icon: Kanban,
    title: "Sales pipeline",
    copy: "Move deals across stages you define. See value and progress without a spreadsheet.",
  },
  {
    icon: Building2,
    title: "Built for your business",
    copy: "Add your own fields, statuses, tags, and interaction types — no code changes required.",
  },
  {
    icon: Settings2,
    title: "Team roles that fit",
    copy: "Admin, Manager, and Staff permissions so settings stay protected while the team stays productive.",
  },
];

const steps = [
  {
    n: "01",
    title: "Create your workspace",
    copy: "Register your business. PulseCRM seeds sensible defaults so you can start in minutes.",
  },
  {
    n: "02",
    title: "Add people and deals",
    copy: "Import the relationships that matter — customers, companies, opportunities, and follow-ups.",
  },
  {
    n: "03",
    title: "Shape it to your process",
    copy: "Tune pipeline stages, custom fields, and tags so the CRM mirrors how you already work.",
  },
];

export default function LandingPage() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div className="landing min-h-screen bg-[#07141a] text-slate-100">
      <header className="absolute inset-x-0 top-0 z-20">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
          <div className="text-sm font-semibold tracking-[0.22em] text-teal-300 uppercase">
            PulseCRM
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="rounded-lg px-3 py-2 text-sm text-slate-300 transition hover:text-white"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-teal-500 px-3.5 py-2 text-sm font-medium text-slate-950 transition hover:bg-teal-400"
            >
              Start free
            </Link>
          </div>
        </div>
      </header>

      {/* Hero — one composition */}
      <section className="relative min-h-[100svh] overflow-hidden">
        <div
          className="absolute inset-0"
          aria-hidden
          style={{
            background:
              "radial-gradient(ellipse 70% 55% at 70% 35%, rgba(20,184,166,0.22), transparent 55%), radial-gradient(ellipse 50% 40% at 15% 80%, rgba(45,212,191,0.08), transparent 50%), linear-gradient(165deg, #041016 0%, #0b1c24 45%, #0f2a2e 100%)",
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          aria-hidden
          style={{
            backgroundImage:
              "linear-gradient(rgba(148,163,184,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.07) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage:
              "radial-gradient(ellipse 80% 70% at 50% 40%, black, transparent)",
          }}
        />

        <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-end px-5 pb-10 pt-28 sm:px-8 sm:pb-14 lg:justify-center lg:pb-20 lg:pt-24">
          <div
            className={`max-w-xl transition-all duration-700 ease-out ${
              ready ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
            }`}
          >
            <p className="mb-4 text-xs font-semibold tracking-[0.28em] text-teal-300 uppercase sm:text-sm">
              PulseCRM
            </p>
            <h1 className="text-[2.35rem] leading-[1.05] font-semibold tracking-tight text-white sm:text-5xl lg:text-[3.4rem]">
              Know who to follow up with — before the deal goes cold.
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-slate-300 sm:text-lg">
              A customisable CRM for small teams: customers, conversations,
              tasks, and pipeline in one calm workspace.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-teal-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-teal-300"
              >
                Create your workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-5 py-3 text-sm font-medium text-white backdrop-blur transition hover:bg-white/10"
              >
                Sign in
              </Link>
            </div>
          </div>

          {/* Dominant product visual */}
          <div
            className={`pointer-events-none absolute inset-y-0 right-[-8%] hidden w-[58%] items-center lg:flex ${
              ready ? "landing-float opacity-100" : "opacity-0"
            } transition-opacity duration-1000 delay-150`}
            aria-hidden
          >
            <ProductPreview />
          </div>

          <div
            className={`mt-12 lg:hidden ${
              ready ? "landing-rise opacity-100" : "translate-y-6 opacity-0"
            } transition-all duration-700 delay-200`}
          >
            <ProductPreview compact />
          </div>
        </div>
      </section>

      {/* Decision strip */}
      <section className="border-y border-white/10 bg-[#0a1a20]">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:px-8 md:grid-cols-2">
          <div>
            <h2 className="text-lg font-semibold text-white">Built for you if…</h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-300">
              <li>You run a small business and relationships live in inboxes or spreadsheets.</li>
              <li>You need follow-ups, pipeline stages, and notes without enterprise complexity.</li>
              <li>You want fields and stages that match how your business actually works.</li>
            </ul>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Skip it if…</h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-300">
              <li>You need AI chatbots, predictive scoring, or marketing automation today.</li>
              <li>You’re looking for a massive enterprise suite with dozens of modules.</li>
              <li>You only need a personal to-do list — not shared customer history.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <p className="text-xs font-semibold tracking-[0.22em] text-teal-400 uppercase">
          How it works
        </p>
        <h2 className="mt-3 max-w-lg text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Three steps from empty inbox to a living customer record.
        </h2>
        <div className="mt-12 grid gap-10 md:grid-cols-3">
          {steps.map((step) => (
            <div key={step.n} className="relative">
              <div className="font-mono text-sm text-teal-500/80">{step.n}</div>
              <h3 className="mt-3 text-xl font-semibold text-white">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{step.copy}</p>
            </div>
          ))}
        </div>
      </section>

      {/* What you get */}
      <section className="border-t border-white/10 bg-[#061218]">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
          <p className="text-xs font-semibold tracking-[0.22em] text-teal-400 uppercase">
            What’s inside
          </p>
          <h2 className="mt-3 max-w-xl text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Everything a small team needs to stay on top of relationships.
          </h2>
          <div className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {capabilities.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title}>
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-teal-500/15 text-teal-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {item.copy}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden border-t border-white/10">
        <div
          className="absolute inset-0"
          aria-hidden
          style={{
            background:
              "radial-gradient(ellipse 60% 80% at 50% 100%, rgba(20,184,166,0.18), transparent 60%)",
          }}
        />
        <div className="relative mx-auto max-w-3xl px-5 py-20 text-center sm:px-8 sm:py-28">
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Ready to replace the spreadsheet?
          </h2>
          <p className="mx-auto mt-4 max-w-md text-base text-slate-300">
            Spin up a workspace in under a minute. Demo data is included if you
            want to click around first.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-lg bg-teal-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-teal-300"
            >
              Start free workspace
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center rounded-lg px-5 py-3 text-sm font-medium text-slate-300 transition hover:text-white"
            >
              Use demo login →
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 px-5 py-8 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-xs font-semibold tracking-[0.2em] text-teal-500/80 uppercase">
            PulseCRM
          </div>
          <p className="text-xs text-slate-500">
            Customisable CRM for small businesses — no AI layer in this version.
          </p>
        </div>
      </footer>
    </div>
  );
}

function ProductPreview({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`landing-preview relative w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0f1f27] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.55)] ${
        compact ? "max-w-lg" : "max-w-2xl"
      }`}
    >
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
        <span className="ml-3 text-[11px] tracking-wide text-slate-500">
          dashboard · Northwind Renovations
        </span>
      </div>
      <div className="grid grid-cols-[140px_1fr]">
        <aside className="space-y-2 border-r border-white/10 bg-[#0c1a20] p-3">
          {["Dashboard", "Customers", "Pipeline", "Tasks"].map((label, i) => (
            <div
              key={label}
              className={`rounded-md px-2.5 py-1.5 text-[11px] ${
                i === 0
                  ? "bg-teal-600/90 font-medium text-white"
                  : "text-slate-400"
              }`}
            >
              {label}
            </div>
          ))}
        </aside>
        <div className="space-y-3 p-4">
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "Customers", value: "128" },
              { label: "Open tasks", value: "14" },
              { label: "Pipeline", value: "$84k" },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-lg border border-white/8 bg-white/[0.03] px-2.5 py-2"
              >
                <div className="text-[10px] text-slate-500">{kpi.label}</div>
                <div className="mt-0.5 text-sm font-semibold text-white">
                  {kpi.value}
                </div>
              </div>
            ))}
          </div>
          <div className="rounded-lg border border-white/8 bg-white/[0.03] p-3">
            <div className="mb-2 text-[11px] font-medium text-slate-300">
              Upcoming follow-ups
            </div>
            {[
              { name: "Jordan Lee", when: "Tomorrow", urgent: false },
              { name: "Taylor Kim", when: "Overdue", urgent: true },
              { name: "Casey Nguyen", when: "Fri", urgent: false },
            ].map((row) => (
              <div
                key={row.name}
                className="flex items-center justify-between border-t border-white/5 py-2 text-[11px]"
              >
                <span className="text-slate-300">{row.name}</span>
                <span
                  className={
                    row.urgent ? "font-medium text-rose-300" : "text-slate-500"
                  }
                >
                  {row.when}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
