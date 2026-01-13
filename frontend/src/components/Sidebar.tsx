'use client'

import { usePathname, useRouter } from 'next/navigation'
import LanguageSwitcher from './LanguageSwitcher'
import {
  LayoutGrid,
  Map,
  Radar,
  Database,
  Users,
  FileText,
  Settings2,
  ChevronRight,
  Plus,
  Newspaper,
  Mountain,
  CalendarDays,
  MessageSquare,
  FileBarChart,
  Calendar
} from 'lucide-react'

interface NavItem {
  id: string
  label: string
  icon: any
  badge?: number | boolean
  group: 'workspace' | 'data' | 'system'
}

interface SidebarProps {
  activeTab?: string
  onTabChange?: (tab: string) => void
  userName?: string
  userRole?: string
}

export default function Sidebar({ activeTab, onTabChange, userName = 'Utilisateur', userRole = 'viewer' }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()

  const allNavItems: NavItem[] = [
    { id: 'dashboard', label: 'Vue Générale', icon: LayoutGrid, group: 'workspace' },
    { id: 'reports', label: 'Rapports', icon: FileBarChart, group: 'workspace' },
    { id: 'scheduled-reports', label: 'Rapports Programmés', icon: Calendar, group: 'workspace' },
    { id: 'activites', label: 'Activités Terrain', icon: Radar, group: 'data' },
    { id: 'contenu-media', label: 'Contenu Multimédia', icon: CalendarDays, group: 'data' },
    { id: 'visites', label: 'Visites & Stages', icon: Users, group: 'data' },
    { id: 'presse', label: 'Revue de Presse', icon: Newspaper, group: 'data' },
    { id: 'newsletter', label: 'Newsletter', icon: FileText, group: 'data' },
    { id: 'terrains', label: 'Terrain Virunga', icon: Mountain, group: 'data' },
    { id: 'limites', label: 'Limites du Parc', icon: Map, group: 'data' },
    { id: 'ora', label: 'Assistant IA', icon: MessageSquare, badge: true, group: 'data' },
  ]

  // Filter navItems based on userRole - show reports for owner/admin, Ora only for owner
  const navItems = allNavItems.filter(item => {
    if (item.id === 'ora' && userRole !== 'owner') return false
    if ((item.id === 'reports' || item.id === 'scheduled-reports') && !['owner', 'admin'].includes(userRole)) return false
    return true
  })

  const groupedItems = {
    workspace: navItems.filter(item => item.group === 'workspace'),
    data: navItems.filter(item => item.group === 'data'),
    system: navItems.filter(item => item.group === 'system'),
  }

  const handleNavClick = (id: string) => {
    if (id === 'reports') {
      router.push('/reports')
      return
    }
    if (onTabChange) {
      onTabChange(id)
    }
  }

  const NavButton = ({ item }: { item: NavItem }) => {
    const isActive = activeTab === item.id
    const Icon = item.icon

    return (
      <>
        <style jsx>{`
          @keyframes icon-glow {
            0%, 100% {
              opacity: 1;
              transform: scale(1);
            }
            50% {
              opacity: 0.7;
              transform: scale(1.1);
            }
          }

          @keyframes icon-shimmer {
            0% {
              background-position: -200% 0;
            }
            100% {
              background-position: 200% 0;
            }
          }

          .icon-active {
            animation: icon-glow 2s ease-in-out infinite;
          }

          .icon-shimmer {
            background: linear-gradient(90deg,
              rgba(255,255,255,0.1) 0%,
              rgba(16,185,129,0.3) 50%,
              rgba(255,255,255,0.1) 100%
            );
            background-size: 200% 100%;
            animation: icon-shimmer 3s linear infinite;
          }
        `}</style>

        <button
          onClick={() => handleNavClick(item.id)}
          className={`
            flex items-center gap-2.5 px-2 py-1.5 rounded-md transition-all duration-300 w-full group relative overflow-hidden
            ${isActive
              ? 'bg-surfaceHighlight border border-border text-white shadow-lg shadow-emerald-500/10'
              : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.02]'
            }
          `}
        >
          {/* Shimmer effect for active tab */}
          {isActive && (
            <div className="absolute inset-0 icon-shimmer opacity-50 pointer-events-none" />
          )}

          <Icon
            className={`
              w-4 h-4 relative z-10 transition-all duration-300
              ${isActive ? 'text-emerald-400 icon-active' : 'opacity-70 group-hover:opacity-100 group-hover:scale-110'}
            `}
          />
          <span className="text-[13px] font-medium relative z-10">{item.label}</span>
          {item.badge === true && (
            <div className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.8)] animate-pulse z-10"></div>
          )}
          {typeof item.badge === 'number' && (
            <span className="ml-auto text-[10px] font-mono text-zinc-500 group-hover:text-zinc-400 z-10">{item.badge}</span>
          )}
          {isActive && (
            <span className="ml-auto text-[10px] font-mono text-emerald-400 group-hover:text-emerald-300 z-10">G</span>
          )}
        </button>
      </>
    )
  }

  return (
    <aside className="w-[240px] flex flex-col z-20 relative">
      {/* Header Brand */}
      <div className="h-12 flex items-center px-4 mb-4">
        <div className="flex items-center gap-2.5 text-white">
          <div className="w-5 h-5 rounded bg-virunga-green flex items-center justify-center">
            <span className="text-[10px] font-bold">V</span>
          </div>
          <span className="font-semibold tracking-tight text-[13px]">Virunga</span>
          <span className="text-zinc-600 font-mono text-[10px]">BETA</span>
        </div>
      </div>

      {/* Navigation Groups */}
      <div className="flex-1 overflow-y-auto no-scrollbar space-y-8">
        {/* Group 1: Workspace */}
        <div className="space-y-0.5 px-2">
          <div className="px-2 pb-1.5">
            <span className="text-[10px] font-medium text-zinc-600 uppercase tracking-widest">Workspace</span>
          </div>
          {groupedItems.workspace.map(item => (
            <NavButton key={item.id} item={item} />
          ))}
        </div>

        {/* Group 2: Data */}
        <div className="space-y-0.5 px-2">
          <div className="px-2 pb-1.5 flex items-center justify-between">
            <span className="text-[10px] font-medium text-zinc-600 uppercase tracking-widest">Données</span>
            <Plus className="w-3 h-3 text-zinc-600 cursor-pointer hover:text-white transition-colors" />
          </div>
          {groupedItems.data.map(item => (
            <NavButton key={item.id} item={item} />
          ))}
        </div>

        {/* Group 3: Reports (Owner/Admin only) */}
        {(userRole === 'owner' || userRole === 'admin') && (
          <div className="space-y-0.5 px-2">
            <div className="px-2 pb-1.5">
              <span className="text-[10px] font-medium text-zinc-600 uppercase tracking-widest">Rapports</span>
            </div>
            <button
              onClick={() => handleNavClick('reports')}
              className={`flex items-center gap-2.5 px-2 py-1.5 rounded-md transition-colors w-full group ${
                pathname === '/reports'
                  ? 'bg-surfaceHighlight border border-border text-white'
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.02]'
              }`}
            >
              <FileBarChart className="w-4 h-4 opacity-70 group-hover:opacity-100" />
              <span className="text-[13px]">Génération Rapports</span>
            </button>
          </div>
        )}

        {/* Group 4: Settings */}
        <div className="space-y-0.5 px-2">
          <div className="px-2 pb-1.5">
            <span className="text-[10px] font-medium text-zinc-600 uppercase tracking-widest">Système</span>
          </div>
          <button className="flex items-center gap-2.5 px-2 py-1.5 rounded-md text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.02] transition-colors w-full group">
            <Settings2 className="w-4 h-4 opacity-70 group-hover:opacity-100" />
            <span className="text-[13px]">Configuration</span>
          </button>
        </div>
      </div>

      {/* Language Switcher */}
      <div className="px-2 pb-3">
        <LanguageSwitcher />
      </div>

      {/* Profile Footer */}
      <div className="px-2 pt-2">
        <button className="w-full flex items-center gap-3 px-2 py-2 rounded-md hover:bg-white/[0.04] transition-colors group">
          <div className="w-6 h-6 rounded-full bg-gradient-to-b from-zinc-700 to-zinc-800 border border-white/10 flex items-center justify-center text-[9px] text-white font-bold tracking-tighter">
            {userName.substring(0, 2).toUpperCase()}
          </div>
          <div className="flex-1 text-left">
            <div className="text-[12px] text-zinc-300">{userName}</div>
          </div>
          <ChevronRight className="w-3 h-3 text-zinc-600 group-hover:text-zinc-400" />
        </button>
      </div>
    </aside>
  )
}
