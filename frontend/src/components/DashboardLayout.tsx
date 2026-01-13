'use client'

import { ReactNode, useState } from 'react'
import Sidebar from './Sidebar'
import { Search, Bell } from 'lucide-react'
import { PresentationButton } from './PresentationMode'
import NotificationsPanel from './NotificationsPanel'
import GlobalSearch from './GlobalSearch'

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
  const [showNotifications, setShowNotifications] = useState(false)
  const [showSearch, setShowSearch] = useState(false)

  return (
    <div className="h-screen w-full flex bg-bg p-3 gap-3">
      <div className="absolute inset-0 bg-noise pointer-events-none z-0"></div>

      {/* Sidebar */}
      <Sidebar activeTab={activeTab} onTabChange={onTabChange} userName={userName} userRole={userRole} />

      {/* Main Canvas */}
      <main className="flex-1 flex flex-col bg-surface border border-border rounded-xl shadow-2xl overflow-hidden relative z-10">
        {/* Top Bar */}
        <header className="h-12 border-b border-border flex items-center justify-between px-4 bg-surface/50 backdrop-blur-sm sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <span className="text-zinc-500 text-sm">{title}</span>
            <span className="text-zinc-700 text-xs">/</span>
            <span className="text-zinc-200 text-sm font-medium">{subtitle}</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-surfaceHighlight border border-border rounded-md px-2 py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[11px] text-zinc-400 font-mono">LIVE</span>
            </div>
            <div className="h-4 w-[1px] bg-border mx-1"></div>
            <PresentationButton />
            <div className="relative">
              <button
                onClick={() => setShowSearch(!showSearch)}
                className="text-zinc-500 hover:text-white hover:scale-110 transition-all duration-200"
              >
                <Search className="w-4 h-4" />
              </button>
              {showSearch && (
                <GlobalSearch onClose={() => setShowSearch(false)} />
              )}
            </div>
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="text-zinc-500 hover:text-white hover:scale-110 transition-all duration-200 relative"
              >
                <Bell className="w-4 h-4" />
              </button>
              {showNotifications && (
                <NotificationsPanel
                  userRole={userRole}
                  onClose={() => setShowNotifications(false)}
                />
              )}
            </div>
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
