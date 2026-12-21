import { useEffect, useState } from 'react'
import {
  CalculatorIcon,
  ClockIcon,
  FolderOpenIcon,
  LayoutDashboardIcon,
  MoonIcon,
  PieChartIcon,
  SaveIcon,
  SettingsIcon,
  SunIcon,
  UsersIcon
} from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger
} from '@/components/ui/sidebar'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'

import { overhead, portfolio, projects, team, type Tier } from './sample-data'

const palettes = [
  { id: 'neutral', label: 'Neutral', swatch: 'oklch(0.205 0 0)' },
  { id: 'indigo', label: 'Indigo', swatch: 'oklch(0.47 0.2 268)' },
  { id: 'teal', label: 'Teal', swatch: 'oklch(0.5 0.1 190)' },
  { id: 'ember', label: 'Ember', swatch: 'oklch(0.55 0.19 40)' }
] as const

type PaletteId = (typeof palettes)[number]['id']

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboardIcon, active: true },
  { label: 'Portfolio', icon: PieChartIcon },
  { label: 'Time entries', icon: ClockIcon },
  { label: 'Team', icon: UsersIcon },
  { label: 'Loaded costs', icon: CalculatorIcon },
  { label: 'Settings', icon: SettingsIcon }
]

const dollars = (value: number, cents = false) =>
  value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0
  })

const percent = (value: number) => `${value.toFixed(1)}%`

const marginTone = (marginPercent: number) =>
  marginPercent < 0 ? 'text-negative' : marginPercent < 20 ? 'text-caution' : 'text-positive'

const tierStyle: Record<Tier, string> = {
  Alpha: 'bg-positive/15 text-positive',
  Beta: 'bg-caution/15 text-caution',
  Gamma: 'bg-negative/15 text-negative'
}

const MvgDashboard = () => {
  const [palette, setPalette] = useState<PaletteId>('indigo')
  const [dark, setDark] = useState(false)

  // Set on <html> so the theme also reaches menus that render outside this tree.
  useEffect(() => {
    const root = document.documentElement
    palettes.forEach(p => root.classList.remove(`palette-${p.id}`))
    if (palette !== 'neutral') root.classList.add(`palette-${palette}`)
    root.classList.toggle('dark', dark)
  }, [palette, dark])

  const stats = [
    { label: 'Revenue', value: dollars(portfolio.revenue) },
    { label: 'Portfolio margin', value: percent(portfolio.marginPercent), tone: marginTone(portfolio.marginPercent) },
    { label: 'Yield per hour', value: dollars(portfolio.yieldPerHour, true) },
    { label: 'Overhead per hour', value: dollars(overhead.perHour, true) }
  ]

  return (
    <div className='bg-background text-foreground flex min-h-dvh w-full'>
      <SidebarProvider>
        <Sidebar>
          <SidebarHeader className='px-4 py-4'>
            <span className='text-base font-semibold'>MV&amp;G Console</span>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  {navItems.map(item => (
                    <SidebarMenuItem key={item.label}>
                      <SidebarMenuButton
                        isActive={item.active}
                        className='data-[active=true]:bg-primary/10 data-[active=true]:text-primary'
                      >
                        <item.icon />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter className='gap-2 p-4'>
            <Button variant='outline' className='justify-start'>
              <FolderOpenIcon />
              Open file
            </Button>
            <Button className='justify-start'>
              <SaveIcon />
              Save to file
            </Button>
          </SidebarFooter>
        </Sidebar>

        <div className='flex min-w-0 flex-1 flex-col'>
          <header className='bg-card sticky top-0 z-50 border-b'>
            <div className='mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-2 sm:px-6'>
              <SidebarTrigger className='[&_svg]:size-5!' />
              <Separator orientation='vertical' className='hidden h-4! sm:block' />
              <h1 className='text-base font-medium'>Dashboard</h1>
              <div className='ml-auto flex items-center gap-2'>
                <span className='text-muted-foreground hidden text-xs sm:inline'>Sandbox colors</span>
                {palettes.map(p => (
                  <button
                    key={p.id}
                    type='button'
                    title={p.label}
                    aria-label={`${p.label} colors`}
                    aria-pressed={palette === p.id}
                    onClick={() => setPalette(p.id)}
                    className={cn(
                      'size-6 rounded-full border-2 transition',
                      palette === p.id ? 'border-foreground' : 'border-border'
                    )}
                    style={{ backgroundColor: p.swatch }}
                  />
                ))}
                <Button
                  variant='ghost'
                  size='icon'
                  aria-label={dark ? 'Use light mode' : 'Use dark mode'}
                  onClick={() => setDark(d => !d)}
                >
                  {dark ? <SunIcon /> : <MoonIcon />}
                </Button>
              </div>
            </div>
          </header>

          <main className='mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6'>
            <p className='border-caution/40 bg-caution/10 rounded-md border px-3 py-2 text-sm'>
              Sample data. These figures are copied from the current app and have not been checked yet.
            </p>

            <div className='grid grid-cols-2 gap-4 lg:grid-cols-4'>
              {stats.map(stat => (
                <Card key={stat.label} className='gap-1 py-4'>
                  <CardHeader className='px-4'>
                    <CardDescription>{stat.label}</CardDescription>
                  </CardHeader>
                  <CardContent className='px-4'>
                    <p className={cn('text-2xl font-semibold tabular-nums', stat.tone)}>{stat.value}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Projects</CardTitle>
                <CardDescription>Labor cost, margin and portfolio tier</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Project</TableHead>
                      <TableHead className='text-right'>Labor cost</TableHead>
                      <TableHead className='text-right'>Margin</TableHead>
                      <TableHead className='hidden text-right sm:table-cell'>Tier</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {projects.map(project => (
                      <TableRow key={project.name}>
                        <TableCell className='font-medium'>
                          {project.name}
                          <Badge className={cn('mt-1 flex w-fit border-0 sm:hidden', tierStyle[project.tier])}>
                            {project.tier}
                          </Badge>
                        </TableCell>
                        <TableCell className='text-right tabular-nums'>{dollars(project.laborCost)}</TableCell>
                        <TableCell className={cn('text-right font-medium tabular-nums', marginTone(project.marginPercent))}>
                          {percent(project.marginPercent)}
                        </TableCell>
                        <TableCell className='hidden text-right sm:table-cell'>
                          <Badge className={cn('border-0', tierStyle[project.tier])}>{project.tier}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <div className='grid gap-6 lg:grid-cols-2'>
              <Card>
                <CardHeader>
                  <CardTitle>Team</CardTitle>
                  <CardDescription>Loaded cost per hour</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableBody>
                      {team.map(member => (
                        <TableRow key={member.name}>
                          <TableCell className='font-medium'>{member.name}</TableCell>
                          <TableCell className='text-right tabular-nums'>
                            {dollars(member.loadedHourlyCost, true)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Overhead</CardTitle>
                  <CardDescription>Shared costs spread across the team</CardDescription>
                </CardHeader>
                <CardContent>
                  <dl className='grid grid-cols-3 gap-4'>
                    {[
                      { label: 'Per year', value: dollars(overhead.perYear) },
                      { label: 'Per employee', value: dollars(overhead.perEmployee) },
                      { label: 'Per hour', value: dollars(overhead.perHour, true) }
                    ].map(item => (
                      <div key={item.label}>
                        <dt className='text-muted-foreground text-sm'>{item.label}</dt>
                        <dd className='text-lg font-semibold tabular-nums sm:text-xl'>{item.value}</dd>
                      </div>
                    ))}
                  </dl>
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </SidebarProvider>
    </div>
  )
}

export default MvgDashboard
