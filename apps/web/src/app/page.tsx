import { ArrowRight, Bot, Cpu, Route, Target } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

import { HeroGraph } from '@/components/brand/hero-graph';
import { Logo } from '@/components/brand/logo';

export const metadata: Metadata = {
  title: { absolute: 'SV-OS — Know exactly what to learn next' },
  description:
    'A knowledge graph of computer science mapped to tech careers. Pick a role, follow the route, and learn with an AI tutor and hands-on simulators.',
};

const STATS = [
  { value: '300+', label: 'concepts, linked by what you need first' },
  { value: '12', label: 'tech careers with a mapped route' },
  { value: '34', label: 'projects to prove what you learned' },
  { value: '1,000+', label: 'curated learning resources' },
];

const STEPS = [
  {
    title: 'Pick a career',
    body: 'Backend, security, data, systems. Choose the role you are aiming at.',
  },
  {
    title: 'See your route',
    body: 'SV-OS shows every concept on the way, in the order that makes sense, minus what you already know.',
  },
  {
    title: 'Learn with a tutor',
    body: 'Ask the AI tutor about the concept in front of you. It answers from your route, not from thin air.',
  },
  {
    title: 'Prove it with projects',
    body: 'Build something real at each stage, then mark the concepts as done.',
  },
];

const buttonBase =
  'focus-visible:ring-primary-500 inline-flex h-12 items-center justify-center gap-2 rounded-lg px-6 text-base font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98] motion-reduce:active:scale-100 focus-visible:ring-offset-neutral-50 dark:focus-visible:ring-offset-neutral-950';
const accentButton = `${buttonBase} bg-accent-500 hover:bg-accent-400 text-neutral-950 shadow-sm`;
const outlineButton = `${buttonBase} border border-neutral-300 text-neutral-900 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-100 dark:hover:bg-neutral-900`;

export default function HomePage() {
  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-950 dark:bg-neutral-950 dark:text-neutral-50">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-neutral-200/70 bg-neutral-50/80 backdrop-blur-xl dark:border-neutral-800/70 dark:bg-neutral-950/80">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Logo />
          <nav aria-label="Primary" className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/explore"
              className="hidden rounded-md px-3 py-2 text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-950 sm:block dark:text-neutral-400 dark:hover:text-neutral-50"
            >
              Explore
            </Link>
            <Link
              href="/careers"
              className="hidden rounded-md px-3 py-2 text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-950 sm:block dark:text-neutral-400 dark:hover:text-neutral-50"
            >
              Careers
            </Link>
            <Link
              href="/login"
              className="rounded-md px-3 py-2 text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-neutral-50"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="bg-accent-500 hover:bg-accent-400 focus-visible:ring-primary-500 ml-1 inline-flex h-10 items-center rounded-lg px-4 text-sm font-semibold text-neutral-950 transition-all focus-visible:outline-none focus-visible:ring-2 active:scale-[0.98]"
            >
              Get started
            </Link>
          </nav>
        </div>
      </header>

      <main id="main-content">
        {/* Hero */}
        <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 pb-20 pt-16 lg:grid-cols-[1.05fr_1fr] lg:pb-28 lg:pt-24">
          <div>
            <h1 className="font-display text-balance text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
              Know exactly what to learn next.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-neutral-600 dark:text-neutral-400">
              SV-OS maps computer science to the careers it leads to. Choose a role, see the route
              from where you are, and spend every study hour on something that moves you closer.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/signup" className={accentButton}>
                Start learning free
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/explore" className={outlineButton}>
                Explore the graph
              </Link>
            </div>
            <p className="mt-4 text-sm text-neutral-500 dark:text-neutral-400">
              Free to start. No credit card.
            </p>
          </div>

          <div className="rounded-3xl border border-neutral-200 bg-neutral-100/60 p-4 sm:p-6 dark:border-neutral-800 dark:bg-neutral-900/50">
            <HeroGraph className="h-auto w-full" />
          </div>
        </section>

        {/* Numbers */}
        <section aria-label="SV-OS at a glance" className="bg-primary-700 dark:bg-primary-900">
          <dl className="mx-auto grid max-w-7xl gap-8 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.label}>
                <dt className="font-display text-5xl font-bold tracking-tight text-white">
                  {s.value}
                </dt>
                <dd className="text-primary-100 mt-2 max-w-[18rem] text-sm leading-relaxed">
                  {s.label}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* How it works — an actual sequence */}
        <section className="mx-auto max-w-7xl px-6 py-24">
          <h2 className="font-display max-w-2xl text-balance text-4xl font-bold tracking-tight sm:text-5xl">
            From a job title to a daily plan in four steps.
          </h2>
          <ol className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-200 sm:grid-cols-2 lg:grid-cols-4 dark:border-neutral-800 dark:bg-neutral-800">
            {STEPS.map((step, i) => (
              <li key={step.title} className="bg-neutral-50 p-7 dark:bg-neutral-950">
                <span className="font-display text-primary-600 dark:text-primary-300 text-3xl font-bold">
                  {i + 1}
                </span>
                <h3 className="font-display mt-4 text-xl font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* Product tour */}
        <section className="mx-auto max-w-7xl space-y-24 px-6 pb-24">
          {/* AI tutor */}
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <Bot className="text-primary-600 dark:text-primary-300 h-8 w-8" aria-hidden="true" />
              <h2 className="font-display mt-4 text-balance text-3xl font-bold tracking-tight sm:text-4xl">
                A tutor that knows where you are on the route.
              </h2>
              <p className="mt-4 max-w-lg leading-relaxed text-neutral-600 dark:text-neutral-400">
                Ask why hash tables matter for your backend path, and the answer cites the concepts
                you have finished and the ones coming next.
              </p>
            </div>
            <div
              aria-hidden="true"
              className="space-y-3 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900"
            >
              <div className="bg-primary-600 ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-md px-4 py-2.5 text-sm text-white">
                Why do I need hash tables before REST APIs?
              </div>
              <div className="w-fit max-w-[85%] rounded-2xl rounded-bl-md bg-neutral-100 px-4 py-2.5 text-sm leading-relaxed text-neutral-800 dark:bg-neutral-800 dark:text-neutral-100">
                Every API you will build leans on key-value lookups: sessions, caches, routing
                tables. You finished Arrays, so hash tables are the next step on your route.
              </div>
              <div className="flex gap-2 pl-1 text-xs text-neutral-500 dark:text-neutral-400">
                <span className="rounded-full border border-neutral-200 px-2.5 py-1 dark:border-neutral-700">
                  Hash tables
                </span>
                <span className="rounded-full border border-neutral-200 px-2.5 py-1 dark:border-neutral-700">
                  HTTP
                </span>
              </div>
            </div>
          </div>

          {/* Simulators */}
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="order-2 grid grid-cols-2 gap-3 lg:order-1" aria-hidden="true">
              {['Regex engine', 'Bytecode VM', 'SAT solver', 'Vulnerability scanner'].map((t) => (
                <div
                  key={t}
                  className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900"
                >
                  <Cpu className="text-primary-600 dark:text-primary-300 h-5 w-5" />
                  <p className="font-display mt-6 text-base font-semibold">{t}</p>
                  <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                    Runs in your browser
                  </p>
                </div>
              ))}
            </div>
            <div className="order-1 lg:order-2">
              <Route
                className="text-primary-600 dark:text-primary-300 h-8 w-8"
                aria-hidden="true"
              />
              <h2 className="font-display mt-4 text-balance text-3xl font-bold tracking-tight sm:text-4xl">
                Watch the algorithm run, then build your own.
              </h2>
              <p className="mt-4 max-w-lg leading-relaxed text-neutral-600 dark:text-neutral-400">
                Step through automata, virtual machines and solvers in interactive simulators and
                project demos, with nothing to install.
              </p>
            </div>
          </div>

          {/* Progress */}
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <Target
                className="text-primary-600 dark:text-primary-300 h-8 w-8"
                aria-hidden="true"
              />
              <h2 className="font-display mt-4 text-balance text-3xl font-bold tracking-tight sm:text-4xl">
                See how close you are to the role.
              </h2>
              <p className="mt-4 max-w-lg leading-relaxed text-neutral-600 dark:text-neutral-400">
                Every concept you finish moves the route forward. Your dashboard shows what is done,
                what is next and what is left before you are ready to apply.
              </p>
            </div>
            <div
              aria-hidden="true"
              className="rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900"
            >
              <div className="flex items-baseline justify-between">
                <p className="font-display text-lg font-semibold">Backend Engineer</p>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">14 of 22 concepts</p>
              </div>
              <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                <div className="bg-primary-600 dark:bg-primary-400 h-full w-[64%] rounded-full" />
              </div>
              <p className="mt-4 text-sm text-neutral-600 dark:text-neutral-400">
                Next up: <span className="font-medium">REST APIs</span>
              </p>
            </div>
          </div>
        </section>

        {/* Final call */}
        <section className="bg-primary-800 dark:bg-primary-950">
          <div className="mx-auto flex max-w-7xl flex-col items-start gap-8 px-6 py-20 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="font-display max-w-2xl text-balance text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Your route is already on the map.
            </h2>
            <Link href="/signup" className={`${accentButton} shrink-0 focus-visible:ring-white`}>
              Create your free account
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-neutral-200 dark:border-neutral-800">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
          <Logo size={26} />
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {[
              ['Explore', '/explore'],
              ['Careers', '/careers'],
              ['Projects', '/projects'],
              ['Sign in', '/login'],
            ].map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className="text-neutral-600 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-neutral-50"
              >
                {label}
              </Link>
            ))}
          </nav>
          <p className="text-sm text-neutral-500 dark:text-neutral-500">
            © {new Date().getFullYear()} SV-OS
          </p>
        </div>
      </footer>
    </div>
  );
}
