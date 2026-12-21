import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import Page from '@page'
import { TooltipProvider } from '@/components/ui/tooltip'

// VITE_PAGE=MvgShell15 npm run build renders that page with the teal palette
// instead of the MV&G sample (see vite.config.ts).
let root = <App />
if (Page) {
  document.documentElement.classList.add('palette-teal')
  root = (
    <TooltipProvider>
      <Page />
    </TooltipProvider>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode>{root}</StrictMode>)
