'use client'

import { ReactNode } from 'react'
import Sidebar from './Sidebar'
import { Search, Bell } from 'lucide-react'
import { PresentationButton } from './PresentationMode'

interface DashboardLayoutProps {
  children: ReactNode
  activeTab?: string
  onTabChange?: (tab: string) => void
  userName?: string
  userRole?: string
  title?: string
  subtitle?: string
}

export default function DashboardLayout({
  children,
  activeTab,
  onTabChange,
  userName,
  userRole,
  title = 'Vue Générale',
  subtitle = 'Tableau de Bord'
}: DashboardLayoutProps) {
  return (
    <div className="h-screen w-full flex bg-gradient-to-br from-emerald-950 via-green-950 to-teal-950 p-3 gap-3">
      <div className="absolute inset-0 bg-noise pointer-events-none z-0 opacity-20"></div>

      {/* Sidebar */}
      <Sidebar activeTab={activeTab} onTabChange={onTabChange} userName={userName} userRole={userRole} />

      {/* Main Canvas */}
      <main className="flex-1 flex flex-col glass border-2 border-emerald-500/30 rounded-2xl shadow-2xl shadow-emerald-900/50 overflow-hidden relative z-10 backdrop-blur-xl">
        {/* Top Bar */}
        <header className="h-14 border-b-2 border-emerald-500/30 flex items-center justify-between px-6 bg-gradient-to-r from-emerald-900/30 to-green-900/30 backdrop-blur-md sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <span className="text-emerald-300 text-sm font-semibold">{title}</span>
            <span className="text-emerald-500 text-xs">/</span>
            <span className="text-white text-sm font-bold drop-shadow-lg">{subtitle}</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-emerald-500/20 border border-emerald-400/50 rounded-lg px-3 py-1.5 shadow-lg shadow-emerald-500/20 animate-glow">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse-custom shadow-lg shadow-emerald-400"></span>
              <span className="text-xs text-emerald-300 font-bold tracking-wide">LIVE</span>
            </div>
            <div className="h-6 w-[2px] bg-emerald-500/30 mx-1"></div>
            <PresentationButton />
            <button className="text-emerald-400 hover:text-emerald-300 hover:scale-110 transition-all duration-300">
              <Search className="w-5 h-5" />
            </button>
            <button className="text-emerald-400 hover:text-emerald-300 hover:scale-110 transition-all duration-300 relative">
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-orange-500 rounded-full animate-pulse"></span>
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-6">
          {children}
        </div>
      </main>
    </div>
  )
}
