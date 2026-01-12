'use client'

import { Clock, Calendar } from 'lucide-react'

interface Activity {
  id?: number
  date?: string
  mois?: string
  Mois?: string
  title?: string
  type?: string
  Type?: string
  description?: string
  secteur?: string
  Secteur?: string
  [key: string]: any
}

interface RecentActivitiesTimelineProps {
  activities: Activity[]
  title: string
  type: 'activites' | 'visites' | 'presse' | 'newsletter' | 'contenu-media'
}

export default function RecentActivitiesTimeline({
  activities,
  title,
  type
}: RecentActivitiesTimelineProps) {
  // Get the 5 most recent activities
  const recentActivities = activities.slice(0, 5)

  // Get display fields based on type
  const getDisplayData = (activity: Activity) => {
    switch (type) {
      case 'activites':
        return {
          title: activity["Type d'activité"] || activity.Type || 'Activité',
          description: activity.Secteur || activity.secteur || '',
          date: activity.Mois || activity.mois || activity.Date || '',
          detail: `${activity['Nombre participants'] || 0} participants`
        }
      case 'visites':
        return {
          title: activity["Type de visite"] || activity.Type || 'Visite',
          description: activity.Organisation || '',
          date: activity.Mois || activity.mois || activity.Date || '',
          detail: `${activity['Nombre de visiteurs'] || activity.nombreVisiteurs || 0} visiteurs`
        }
      case 'presse':
        return {
          title: activity["Titre de l'article"] || activity.titre || 'Article',
          description: activity.Media || activity.media || '',
          date: activity.Mois || activity.mois || activity.Date || '',
          detail: activity.Theme || activity.theme || ''
        }
      case 'newsletter':
        return {
          title: activity.objet || activity.Objet || 'Newsletter',
          description: activity.secteur || activity.Secteur || '',
          date: activity.mois || activity.Mois || activity.Date || '',
          detail: `${activity.destinataires || activity.Destinataires || 0} destinataires`
        }
      case 'contenu-media':
        return {
          title: activity.titre || activity.Titre || 'Contenu',
          description: activity.type || activity.Type || '',
          date: activity.mois || activity.Mois || activity.Date || '',
          detail: activity.statut || activity.Statut || ''
        }
      default:
        return {
          title: 'Activité',
          description: '',
          date: '',
          detail: ''
        }
    }
  }

  return (
    <div className="space-y-4">
      {/* Timeline Visualization */}
      <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-4 h-4 text-emerald-500" />
          <h3 className="text-sm font-medium text-white">{title} - 5 Dernières Activités</h3>
        </div>

        <div className="relative">
          {/* Timeline Line */}
          <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-gradient-to-b from-emerald-500 via-green-500 to-transparent"></div>

          {/* Timeline Items */}
          <div className="space-y-6">
            {recentActivities.map((activity, index) => {
              const data = getDisplayData(activity)
              return (
                <div key={index} className="relative pl-8 group">
                  {/* Timeline Dot */}
                  <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-emerald-500 border-4 border-bg flex items-center justify-center group-hover:scale-125 transition-transform">
                    <div className="w-2 h-2 rounded-full bg-white animate-pulse"></div>
                  </div>

                  {/* Content */}
                  <div className="bg-bg border border-border rounded-lg p-3 hover:border-emerald-500 transition-all duration-300 hover:scale-102">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="text-sm font-medium text-white">{data.title}</h4>
                        {data.description && (
                          <p className="text-xs text-zinc-400 mt-1">{data.description}</p>
                        )}
                        {data.detail && (
                          <p className="text-xs text-emerald-400 mt-1">{data.detail}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-zinc-500">
                        <Calendar className="w-3 h-3" />
                        <span>{data.date}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Table of Recent Activities */}
      <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
        <h3 className="text-sm font-medium text-white mb-3">Tableau des 5 Dernières</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 px-3 text-zinc-400 font-medium">Date</th>
                <th className="text-left py-2 px-3 text-zinc-400 font-medium">Titre</th>
                <th className="text-left py-2 px-3 text-zinc-400 font-medium">Description</th>
                <th className="text-left py-2 px-3 text-zinc-400 font-medium">Détail</th>
              </tr>
            </thead>
            <tbody>
              {recentActivities.map((activity, index) => {
                const data = getDisplayData(activity)
                return (
                  <tr
                    key={index}
                    className="border-b border-border/50 hover:bg-bg transition-colors"
                  >
                    <td className="py-2 px-3 text-zinc-300">{data.date}</td>
                    <td className="py-2 px-3 text-white font-medium">{data.title}</td>
                    <td className="py-2 px-3 text-zinc-400">{data.description}</td>
                    <td className="py-2 px-3 text-emerald-400">{data.detail}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
