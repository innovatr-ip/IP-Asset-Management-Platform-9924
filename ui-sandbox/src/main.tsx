import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { TooltipProvider } from '@/components/ui/tooltip'

// VITE_PAGE=DashboardShell15 npm run build renders one Studio page (from the
// git-ignored src/pages/) with the teal palette instead of the MV&G sample.
const pages = import.meta.glob<{ default: React.ComponentType }>('./pages/*.tsx')
const pageName = import.meta.env.VITE_PAGE as string | undefined
const loader = pageName ? pages[`./pages/${pageName}.tsx`] : undefined
if (pageName && !loader) throw new Error(`No page src/pages/${pageName}.tsx`)

let root = <App />
if (loader) {
  document.documentElement.classList.add('palette-teal')
  const Page = lazy(loader)
  root = (
    <TooltipProvider>
      <Suspense>
        <Page />
      </Suspense>
    </TooltipProvider>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode>{root}</StrictMode>)
