import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  Building2,
  CheckCircle2,
  Clock,
  EyeOff,
  FileSpreadsheet,
  GitBranch,
  GraduationCap,
  Inbox,
  Kanban,
  Layers,
  Megaphone,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Stethoscope,
  Tag,
  Users,
  Zap,
} from 'lucide-react';
import { APP_NAME, APP_TAGLINE } from '@/lib/brand';
import { EarlyAccessForm } from './EarlyAccessForm';
import { FaqSection } from './FaqSection';
import { HeroCrmMockup } from './HeroCrmMockup';
import { LandingNav } from './LandingNav';
import { Reveal } from './Reveal';

const PROBLEM_POINTS = [
  {
    icon: FileSpreadsheet,
    title: 'Leads scattered everywhere',
    description:
      'Form downloads sitting inside Facebook, Instagram, Snapchat, spreadsheets, and personal WhatsApp chats.',
  },
  {
    icon: Clock,
    title: 'Slow follow-up',
    description:
      'By the time someone exports a CSV and replies hours later, the prospect has already moved on.',
  },
  {
    icon: EyeOff,
    title: 'No idea which ad works',
    description:
      'You know how much you spent on ads, but not which platform, campaign, or creative brought actual buyers.',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Connect your ad accounts',
    description:
      'Link your Facebook Page in Settings. Your Instagram and Facebook Lead Ads are ready in minutes.',
  },
  {
    step: '02',
    title: 'Leads arrive automatically',
    description:
      'Every time someone submits a lead form, their details, source, campaign, and ad appear in your workspace.',
  },
  {
    step: '03',
    title: 'Follow up on WhatsApp in one click',
    description:
      'Open a pre-filled WhatsApp chat from the lead table or detail page without copying or saving numbers manually.',
  },
  {
    step: '04',
    title: 'See what is working',
    description:
      'Move leads across New, Contacted, Interested, Sold, and Lost to spot which campaigns bring paying customers.',
  },
];

const OUTCOME_POINTS = [
  {
    icon: Zap,
    title: 'Faster replies',
    description:
      'New ad leads show up immediately so your team can message prospects while your offer is still fresh.',
  },
  {
    icon: ShieldCheck,
    title: 'Nothing gets lost',
    description:
      'Every inquiry lives in one shared workspace instead of being buried in screenshots or chat threads.',
  },
  {
    icon: Users,
    title: 'Every lead has an owner and a stage',
    description:
      'Your team works inside one clear pipeline from first contact through Interested, Sold, or Lost.',
  },
  {
    icon: BarChart3,
    title: 'See which campaigns and ads bring the best leads',
    description:
      'Track each lead back to its platform, campaign, and ad so you can invest more in what converts.',
  },
];

const FEATURES = [
  {
    icon: Inbox,
    title: 'Unified lead inbox',
    description: 'Search and filter every lead by name, phone, source, or stage in seconds.',
  },
  {
    icon: Tag,
    title: 'Source and ad tracking',
    description: 'Automatically store the platform, campaign name, and ad name with each lead.',
  },
  {
    icon: Kanban,
    title: 'Pipeline board',
    description: 'Drag and drop leads across stages or update them cleanly on mobile.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Custom stages and fields',
    description: 'Rename stages, pick colors, and add custom text, number, or date fields.',
  },
  {
    icon: MessageCircle,
    title: 'WhatsApp button',
    description: 'Start a WhatsApp conversation in one click using your workspace country code.',
  },
  {
    icon: GitBranch,
    title: 'Team workspaces',
    description: 'Each business gets its own isolated workspace protected by Row Level Security.',
  },
];

const PLATFORMS = [
  {
    name: 'Meta (Facebook & Instagram)',
    detail: 'Automatic Lead Ads webhook sync and manual Page sync.',
    status: 'Available now' as const,
  },
  {
    name: 'Snapchat',
    detail: 'Automatic lead form capture directly into your inbox.',
    status: 'Coming soon' as const,
  },
  {
    name: 'WhatsApp Business',
    detail: 'Send and read WhatsApp messages directly inside the CRM.',
    status: 'Coming soon' as const,
  },
  {
    name: 'Google',
    detail: 'Capture Google Ads lead form extensions automatically.',
    status: 'Coming soon' as const,
  },
  {
    name: 'TikTok',
    detail: 'Sync TikTok Instant Form leads straight to your pipeline.',
    status: 'Coming soon' as const,
  },
  {
    name: 'AI agents',
    detail: 'Reply to new leads and qualify them automatically before handoff.',
    status: 'Coming soon' as const,
  },
];

const AUDIENCES = [
  {
    icon: Building2,
    title: 'Real estate',
    description: 'Capture property inquiries and book site visits fast.',
  },
  {
    icon: Stethoscope,
    title: 'Clinics',
    description: 'Turn dental, skin, and wellness ad leads into appointments.',
  },
  {
    icon: GraduationCap,
    title: 'Education',
    description: 'Follow up with course and admissions inquiries before seats fill.',
  },
  {
    icon: ShoppingBag,
    title: 'E-commerce',
    description: 'Handle high-ticket orders, custom requests, and bulk inquiries.',
  },
  {
    icon: Megaphone,
    title: 'Agencies',
    description: 'Keep client lead pipelines organized and prove which ads convert.',
  },
  {
    icon: Layers,
    title: 'Any business running lead ads',
    description: 'Built for teams that rely on paid ads and fast personal follow-up.',
  },
];

// Public landing page rendered at "/" for visitors who are not logged in.
export function LandingPage() {
  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      {/* 1. Navbar */}
      <LandingNav />

      <main>
        {/* 2. Hero */}
        <section className="relative overflow-hidden border-b border-stone-200/80 bg-stone-50 pt-14 pb-16 sm:pt-20 sm:pb-24">
          {/* Subtle warm architectural grid accent (no purple gradients) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(#d6d3d1_1px,transparent_1px)] [background-size:24px_24px] opacity-40"
          />

          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-3xl text-center">
              <p className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-3.5 py-1 text-xs font-medium text-stone-700 shadow-2xs">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                  aria-hidden="true"
                />
                Built for businesses running Meta Lead Ads
              </p>

              <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-stone-900 sm:text-5xl sm:leading-[1.1]">
                {APP_TAGLINE}
              </h1>

              <p className="mt-5 text-base text-stone-600 sm:text-lg leading-relaxed">
                Your ads create the leads. {APP_NAME} captures them
                automatically from Facebook and Instagram, keeps every campaign
                and ad organised in one pipeline, and lets your team follow up on
                WhatsApp in one click.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  href="/signup"
                  className="inline-flex w-full sm:w-auto min-h-12 items-center justify-center gap-2 rounded-xl bg-stone-900 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-stone-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
                >
                  Get started
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex w-full sm:w-auto min-h-12 items-center justify-center rounded-xl border border-stone-300 bg-white px-6 py-3 text-sm font-semibold text-stone-800 hover:bg-stone-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
                >
                  See how it works
                </a>
              </div>
            </div>

            <Reveal className="mt-12 sm:mt-14" delayMs={80}>
              <HeroCrmMockup />
            </Reveal>
          </div>
        </section>

        {/* 3. The problem */}
        <section className="border-b border-stone-200/80 bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-wider text-stone-500">
                The problem
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                Running ads is only half the job. Most leads go cold waiting for
                a reply.
              </h2>
              <p className="mt-3 text-sm sm:text-base text-stone-600 leading-relaxed">
                When inquiries stay trapped inside ad managers and spreadsheets,
                your ad budget works harder than your follow-up.
              </p>
            </Reveal>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
              {PROBLEM_POINTS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <Reveal key={item.title} delayMs={idx * 70}>
                    <div className="h-full rounded-2xl border border-stone-200 bg-stone-50/70 p-6">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-800">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <h3 className="mt-4 font-display text-base font-semibold text-stone-900">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm text-stone-600 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. How it works */}
        <section
          id="how-it-works"
          className="scroll-mt-20 border-b border-stone-200/80 bg-stone-50 py-16 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-wider text-stone-500">
                How it works
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                From ad click to WhatsApp conversation in four simple steps
              </h2>
            </Reveal>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {HOW_IT_WORKS_STEPS.map((item, idx) => (
                <Reveal key={item.step} delayMs={idx * 70}>
                  <div className="h-full rounded-2xl border border-stone-200 bg-white p-6 shadow-2xs">
                    <span className="inline-flex rounded-md bg-stone-100 px-2.5 py-1 font-mono text-xs font-semibold text-stone-700">
                      {item.step}
                    </span>
                    <h3 className="mt-4 font-display text-base font-semibold text-stone-900">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-stone-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 5. How it helps you get more customers */}
        <section className="border-b border-stone-800 bg-stone-900 py-16 text-stone-100 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-wider text-stone-400">
                Why teams use it
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                How {APP_NAME} helps you turn ad leads into customers
              </h2>
              <p className="mt-3 text-sm sm:text-base text-stone-300 leading-relaxed">
                {APP_NAME} does not create leads — your ads create them. We
                capture them instantly, keep them organised, help your team
                follow up faster, and show which platform and ad bring the best
                leads.
              </p>
            </Reveal>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2">
              {OUTCOME_POINTS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <Reveal key={item.title} delayMs={idx * 60}>
                    <div className="h-full rounded-2xl border border-stone-800 bg-stone-800/50 p-6">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-stone-800 text-emerald-400 border border-stone-700">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <h3 className="mt-4 font-display text-base font-semibold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm text-stone-300 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. Features */}
        <section
          id="features"
          className="scroll-mt-20 border-b border-stone-200/80 bg-white py-16 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-wider text-stone-500">
                Features
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                Everything your sales team needs, nothing to slow them down
              </h2>
            </Reveal>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature, idx) => {
                const Icon = feature.icon;
                return (
                  <Reveal key={feature.title} delayMs={idx * 50}>
                    <div className="h-full rounded-2xl border border-stone-200 bg-stone-50/50 p-6">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-900">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <h3 className="mt-4 font-display text-base font-semibold text-stone-900">
                        {feature.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7. Platforms */}
        <section className="border-b border-stone-200/80 bg-stone-50 py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-wider text-stone-500">
                Platforms &amp; roadmap
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                Live with Meta today. More platforms and automation next.
              </h2>
              <p className="mt-3 text-sm sm:text-base text-stone-600 leading-relaxed">
                Start capturing Facebook and Instagram Lead Ads right now.
                Snapchat, in-CRM WhatsApp Business messaging, Google, TikTok,
                and AI agents are on the way.
              </p>
            </Reveal>

            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {PLATFORMS.map((platform, idx) => {
                const isLive = platform.status === 'Available now';
                return (
                  <Reveal key={platform.name} delayMs={idx * 50}>
                    <div
                      className={`h-full rounded-2xl border p-5 ${
                        isLive
                          ? 'border-emerald-200 bg-white shadow-xs'
                          : 'border-stone-200 bg-white/80'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-display text-base font-semibold text-stone-900">
                          {platform.name}
                        </h3>
                        <span
                          className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                            isLive
                              ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20'
                              : 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/20'
                          }`}
                        >
                          {isLive ? (
                            <CheckCircle2
                              className="h-3 w-3"
                              aria-hidden="true"
                            />
                          ) : (
                            <Clock className="h-3 w-3" aria-hidden="true" />
                          )}
                          {platform.status}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-stone-600 leading-relaxed">
                        {platform.detail}
                      </p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* 8. Who it is for */}
        <section className="border-b border-stone-200/80 bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal className="max-w-2xl">
              <p className="font-mono text-xs font-medium uppercase tracking-wider text-stone-500">
                Who it is for
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                Built for any business that runs lead ads
              </h2>
            </Reveal>

            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {AUDIENCES.map((audience, idx) => {
                const Icon = audience.icon;
                return (
                  <Reveal key={audience.title} delayMs={idx * 50}>
                    <div className="flex items-start gap-3.5 rounded-2xl border border-stone-200 bg-stone-50/50 p-5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-800">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="font-display text-sm font-semibold text-stone-900">
                          {audience.title}
                        </h3>
                        <p className="mt-1 text-sm text-stone-600 leading-relaxed">
                          {audience.description}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* 9. Early access form */}
        <section
          id="early-access"
          className="scroll-mt-20 border-b border-stone-200/80 bg-stone-50 py-16 sm:py-24"
        >
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <Reveal className="text-center mb-8">
              <p className="font-mono text-xs font-medium uppercase tracking-wider text-stone-500">
                Early access
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                Join early access
              </h2>
              <p className="mt-3 text-sm sm:text-base text-stone-600 leading-relaxed">
                Want priority onboarding, early access to Snapchat, WhatsApp
                Business, and AI agents, plus a special early-access offer when
                paid plans launch? Leave your details below.
              </p>
            </Reveal>

            <Reveal delayMs={80}>
              <EarlyAccessForm />
            </Reveal>
          </div>
        </section>

        {/* 10. FAQ */}
        <section
          id="faq"
          className="scroll-mt-20 border-b border-stone-200/80 bg-white py-16 sm:py-24"
        >
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <Reveal className="text-center mb-8">
              <p className="font-mono text-xs font-medium uppercase tracking-wider text-stone-500">
                FAQ
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                Common questions, answered honestly
              </h2>
            </Reveal>

            <Reveal delayMs={60}>
              <FaqSection />
            </Reveal>
          </div>
        </section>

        {/* 11. Final call to action */}
        <section className="bg-stone-50 py-16 sm:py-20">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <Reveal>
              <div className="rounded-3xl border border-stone-800 bg-stone-900 px-6 py-12 text-center text-white shadow-lg sm:px-12 sm:py-16">
                <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                  Ready to stop losing ad leads in spreadsheets?
                </h2>
                <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base text-stone-300 leading-relaxed">
                  Create your isolated workspace in under a minute, connect your
                  Facebook Page, and start following up faster on WhatsApp.
                </p>
                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <Link
                    href="/signup"
                    className="inline-flex w-full sm:w-auto min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-stone-900 hover:bg-stone-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-stone-900"
                  >
                    Get started free
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <a
                    href="#early-access"
                    className="inline-flex w-full sm:w-auto min-h-12 items-center justify-center rounded-xl border border-stone-700 bg-stone-800/80 px-6 py-3 text-sm font-semibold text-stone-100 hover:bg-stone-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-stone-900"
                  >
                    Join early access
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-stone-200 bg-white py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-stone-900 text-white">
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="font-display text-sm font-semibold text-stone-900">
                {APP_NAME}
              </span>
            </div>
            <p className="mt-2 text-xs text-stone-500">{APP_TAGLINE}</p>
          </div>

          <nav
            aria-label="Footer links"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-stone-600"
          >
            <Link
              href="/login"
              className="hover:text-stone-900 transition-colors"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="hover:text-stone-900 transition-colors"
            >
              Get started
            </Link>
            <Link
              href="/privacy"
              className="hover:text-stone-900 transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              href="/data-deletion"
              className="hover:text-stone-900 transition-colors"
            >
              Data Deletion
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
