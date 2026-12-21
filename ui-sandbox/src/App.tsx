import { TooltipProvider } from '@/components/ui/tooltip'
import MvgDashboard from '@/mvg/MvgDashboard'

function App() {
  return (
    <TooltipProvider>
      <MvgDashboard />
    </TooltipProvider>
  )
}

export default App
