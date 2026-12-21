// MV&G sample dashboard on the Dashboard Shell 15 look (the layout chosen on 2026-12-21).
//
// This file is ours and tracked. It only imports Shell 15's design tokens and card
// components, which stay git-ignored (see NOTES.md for reinstalling them).
// Build: npm run build:shell15
//
// Every figure comes from ../sample-data.ts. Nothing is calculated, compared or
// invented here: Shell 15's period changes, goal, calendar, task board and
// team-hours sections are left out because the sample has no data for them.
// Bar lengths are drawing scales only and are not shown as figures.

import { useState, type ReactNode } from 'react'
import { BriefcaseIcon, LayoutGridIcon, MoonIcon, ReceiptIcon, SunIcon, UsersIcon } from 'lucide-react'

import { Panel } from '@/components/shadcn-studio/blocks/dashboard-shell-15/shared'
import {
  FEATURE,
  GLOSS,
  KEYFRAMES,
  RAISED,
  SANS,
  SURFACE,
  THEME,
  TRACK
} from '@/components/shadcn-studio/blocks/dashboard-shell-15/theme'
import { cn } from '@/lib/utils'

import { overhead, portfolio, projects, team, type Tier } from '../sample-data'

// Formatting only: whole dollars for totals, cents for hourly rates
const dollars = (value: number) => `$${value.toLocaleString('en-US', { maximumFractionDigits: 0 })}`
const rate = (value: number) =>
  `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const signedPercent = (value: number) => `${value < 0 ? '−' : ''}${Math.abs(value).toFixed(1)}%`

// Same rules as the plain MV&G sample (MvgDashboard.tsx)
const marginTone = (marginPercent: number) =>
  marginPercent < 0 ? 'text-negative' : marginPercent < 20 ? 'text-caution' : 'text-positive'
const marginFill = (marginPercent: number) =>
  marginPercent < 0 ? 'bg-negative' : marginPercent < 20 ? 'bg-caution' : 'bg-positive'
const tierStyle: Record<Tier, string> = {
  Alpha: 'bg-positive/15 text-positive',
  Beta: 'bg-caution/15 text-caution',
  Gamma: 'bg-negative/15 text-negative'
}

const initials = (name: string) => name.slice(0, 2).toUpperCase()

const RISE = 'animate-[fw-rise_0.6s_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none'

const SECTIONS = [
  { id: 'overview', label: 'Overview', icon: LayoutGridIcon },
  { id: 'projects', label: 'Projects', icon: BriefcaseIcon },
  { id: 'team', label: 'Team', icon: UsersIcon },
  { id: 'overhead', label: 'Overhead', icon: ReceiptIcon }
] as const

const Header = ({ isDark, onTheme }: { isDark: boolean; onTheme: () => void }) => (
  <header className='flex items-center justify-between gap-3 py-2.5 sm:py-3'>
    <div className='flex items-center gap-3'>
      <span
        aria-hidden
        className={cn(FEATURE, 'grid size-10 place-items-center rounded-full text-[10px] font-semibold tracking-[-0.02em]')}
      >
        MV&G
      </span>
      <span className='text-[15px] font-medium tracking-[-0.01em]'>MV&G Console</span>
    </div>

    <nav
      aria-label='Sections'
      className='hidden h-12 items-center gap-1 rounded-full bg-(--fw-card) p-1.5 shadow-(--fw-raised) md:flex'
    >
      {SECTIONS.map(({ id, label, icon: Icon }, i) => (
        <a
          key={id}
          href={`#${id}`}
          className={cn(
            'flex h-9 items-center gap-2 rounded-full px-3.5 text-xs font-medium transition-colors',
            i === 0 ? cn(FEATURE, 'text-white') : 'text-(--fw-grey) hover:text-(--fw-ink)'
          )}
        >
          <Icon aria-hidden className='size-4' />
          {label}
        </a>
      ))}
    </nav>

    <button
      type='button'
      onClick={onTheme}
      aria-label={isDark ? 'Use light theme' : 'Use dark theme'}
      className={cn(RAISED, 'grid size-10 place-items-center rounded-full')}
    >
      {isDark ? <SunIcon aria-hidden className='size-4' /> : <MoonIcon aria-hidden className='size-4' />}
    </button>
  </header>
)

type KpiProps = {
  label: string
  value: string
  note?: string
  tone?: string
  isFeatured?: boolean
  isWide?: boolean
  delay: number
}

const Kpi = ({ label, value, note, tone, isFeatured, isWide, delay }: KpiProps) => (
  <div
    style={{ animationDelay: `${delay}ms` }}
    className={cn(
      RISE,
      'relative isolate flex min-h-[112px] flex-col overflow-hidden rounded-[24px] p-4 sm:min-h-[148px] sm:rounded-[28px] sm:p-5',
      isFeatured ? FEATURE : SURFACE,
      (isFeatured || isWide) && 'col-span-2 xl:col-span-1'
    )}
  >
    <h2 className={cn('text-[13px]', isFeatured ? 'text-white/85' : 'text-(--fw-grey)')}>{label}</h2>
    <p
      className={cn(
        'mt-auto pt-3 text-[clamp(1.5rem,1.2rem+1vw,2.25rem)] leading-[1.1] font-medium tracking-[-0.035em] tabular-nums',
        !isFeatured && tone
      )}
    >
      {value}
    </p>
    {note && <p className={cn('mt-2 text-[11px]', isFeatured ? 'text-white/75' : 'text-(--fw-grey)')}>{note}</p>}
  </div>
)

const Section = ({ id, className, children }: { id: string; className?: string; children: ReactNode }) => (
  <section id={id} aria-labelledby={`${id}-title`} className={cn('scroll-mt-4', className)}>
    {children}
  </section>
)

// Margins drawn from a centre line: left for losses, right for profit. The scale is the largest
// margin in the sample, so the longest bar fills its half.
const MARGIN_SCALE = Math.max(...projects.map(p => Math.abs(p.marginPercent)))

const Projects = () => (
  <Panel title='Projects' caption='Labor cost, margin and portfolio tier'>
    <span id='projects-title' className='sr-only'>
      Projects
    </span>
    <ul className='mt-2 flex flex-col divide-y divide-(--fw-line)'>
      {projects.map(project => {
        const width = `${(Math.abs(project.marginPercent) / MARGIN_SCALE) * 50}%`
        return (
          <li key={project.name} className='flex flex-col gap-3 py-4 first:pt-2 last:pb-0'>
            <div className='flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4'>
              <div className='flex min-w-0 items-center gap-2'>
                <span className='truncate text-sm font-medium'>{project.name}</span>
                <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-medium', tierStyle[project.tier])}>
                  {project.tier}
                </span>
              </div>
              <div className='flex items-baseline justify-between gap-4 text-sm tabular-nums'>
                <span className='text-(--fw-grey)'>
                  <span className='sr-only'>Labor cost </span>
                  {dollars(project.laborCost)}
                </span>
                <span className={cn('w-16 text-right font-medium', marginTone(project.marginPercent))}>
                  <span className='sr-only'>Margin </span>
                  {signedPercent(project.marginPercent)}
                </span>
              </div>
            </div>
            <div aria-hidden className={cn(TRACK, 'relative h-2.5 rounded-full')}>
              <span className='absolute inset-y-0 left-1/2 w-px bg-(--fw-grey)/40' />
              <span
                className={cn(
                  GLOSS,
                  marginFill(project.marginPercent),
                  'absolute inset-y-0 rounded-full',
                  project.marginPercent < 0 ? 'right-1/2' : 'left-1/2'
                )}
                style={{ width }}
              />
            </div>
          </li>
        )
      })}
    </ul>
    <div aria-hidden className='mt-1 flex justify-between text-[11px] text-(--fw-grey)'>
      <span>Loss</span>
      <span>0%</span>
      <span>Profit</span>
    </div>
  </Panel>
)

const COST_SCALE = Math.max(...team.map(m => m.loadedHourlyCost))

const Team = () => (
  <Panel title='Team' caption='Loaded hourly cost' className='h-full'>
    <span id='team-title' className='sr-only'>
      Team
    </span>
    <ul className='mt-2 flex flex-col gap-4'>
      {team.map(member => (
        <li key={member.name} className='flex items-center gap-3'>
          <span
            aria-hidden
            className='grid size-9 shrink-0 place-items-center rounded-full bg-(--fw-soft) text-xs font-semibold text-(--fw-s1) shadow-(--fw-raised)'
          >
            {initials(member.name)}
          </span>
          <div className='flex min-w-0 flex-1 flex-col gap-1.5'>
            <div className='flex items-baseline justify-between gap-3 text-sm'>
              <span className='font-medium'>{member.name}</span>
              <span className='tabular-nums'>{rate(member.loadedHourlyCost)}</span>
            </div>
            <div aria-hidden className={cn(TRACK, 'h-2 rounded-full')}>
              <span
                className={cn(GLOSS, 'block h-full rounded-full bg-(--fw-s1)')}
                style={{ width: `${(member.loadedHourlyCost / COST_SCALE) * 100}%` }}
              />
            </div>
          </div>
        </li>
      ))}
    </ul>
  </Panel>
)

const Overhead = () => (
  <Panel title='Overhead' caption='Per year, per employee and per hour' className='h-full'>
    <span id='overhead-title' className='sr-only'>
      Overhead
    </span>
    <dl className='mt-2 grid gap-3'>
      {[
        { label: 'Per year', value: dollars(overhead.perYear) },
        { label: 'Per employee', value: dollars(overhead.perEmployee) },
        { label: 'Per hour', value: rate(overhead.perHour) }
      ].map(item => (
        <div key={item.label} className={cn(TRACK, 'flex items-baseline justify-between rounded-[18px] px-4 py-3')}>
          <dt className='text-xs text-(--fw-grey)'>{item.label}</dt>
          <dd className='text-lg font-medium tracking-[-0.02em] tabular-nums'>{item.value}</dd>
        </div>
      ))}
    </dl>
  </Panel>
)

const MvgShell15 = () => {
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'))
  const toggleTheme = () => {
    document.documentElement.classList.toggle('dark', !isDark)
    setIsDark(!isDark)
  }

  return (
    <div className={`w-full ${THEME}`}>
      <style href='mvg-shell-15-keyframes' precedence='default'>
        {KEYFRAMES}
      </style>
      <div
        data-fw-root
        className={cn(
          SANS,
          'relative isolate mx-auto flex min-h-dvh max-w-[1440px] flex-col bg-(--fw-page) px-3 pb-3 text-base leading-[1.5] text-(--fw-ink) antialiased sm:px-5 sm:pb-5'
        )}
      >
        <Header isDark={isDark} onTheme={toggleTheme} />

        <main className='flex flex-col gap-3'>
          <Section id='overview' className='flex flex-col gap-3'>
            <div className={cn(RISE, 'flex flex-col gap-3 px-1 pt-4 pb-2 sm:flex-row sm:items-end sm:justify-between')}>
              <div>
                <h1
                  id='overview-title'
                  className='text-[clamp(2rem,1.4rem+2vw,3rem)] leading-[1.05] font-medium tracking-[-0.04em]'
                >
                  Portfolio <span className='text-(--fw-s1)'>overview</span>
                </h1>
                <p className='mt-2 text-sm text-(--fw-grey)'>Revenue, margin and costs from the MV&G sample</p>
              </div>
              <p className='max-w-sm rounded-[18px] border border-caution/40 bg-caution/10 px-3.5 py-2 text-xs leading-relaxed'>
                Sample data. These figures are copied from the current app and have not been checked yet.
              </p>
            </div>

            <div className='grid grid-cols-2 gap-3 xl:grid-cols-4'>
              <Kpi label='Revenue' value={dollars(portfolio.revenue)} note='Whole portfolio' isFeatured delay={0} />
              <Kpi
                label='Portfolio margin'
                value={signedPercent(portfolio.marginPercent)}
                tone={marginTone(portfolio.marginPercent)}
                delay={80}
              />
              <Kpi label='Yield per hour' value={rate(portfolio.yieldPerHour)} delay={160} />
              <Kpi label='Overhead per hour' value={rate(overhead.perHour)} isWide delay={240} />
            </div>
          </Section>

          <div className='grid gap-3 xl:grid-cols-12'>
            <Section id='projects' className={cn(RISE, 'xl:col-span-7')}>
              <Projects />
            </Section>
            <div className='grid gap-3 md:grid-cols-2 xl:col-span-5 xl:grid-cols-1'>
              <Section id='team' className={RISE}>
                <Team />
              </Section>
              <Section id='overhead' className={RISE}>
                <Overhead />
              </Section>
            </div>
          </div>
        </main>

        <footer className='mt-3 flex flex-wrap items-center justify-between gap-2 px-1 py-3 text-[11px] text-(--fw-grey)'>
          <span>MV&G Console · layout sample</span>
          <span>Figures copied from the current app&apos;s demo data, unchecked</span>
        </footer>
      </div>
    </div>
  )
}

export default MvgShell15
