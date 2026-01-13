import dynamic from 'next/dynamic'

// Composants nÃ©cessitant window (cÃ´tÃ© client uniquement)
const DashboardContent = dynamic(() => import('./DashboardContent'), { ssr: false })

export default function DashboardPage() {
  return <DashboardContent />
}
