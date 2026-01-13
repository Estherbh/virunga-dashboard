'use client'

interface HorizontalActivityCardProps {
  activities: any[]
  type: 'global' | 'activites' | 'visites' | 'presse' | 'newsletter' | 'contenu-media' | 'terrains' | 'limites'
}

export default function HorizontalActivityCard({ activities, type }: HorizontalActivityCardProps) {
  const getActivityDisplay = (activity: any) => {
    switch (type) {
      case 'global':
      case 'activites':
        return {
          title: activity["Type d'activité"] || activity.Type || 'Activité',
          subtitle: activity.Secteur || '',
          date: activity.Date || activity.Mois,
          badge: activity.Organisateur || '',
          color: 'bg-blue-500/20 text-blue-400'
        }
      case 'visites':
        return {
          title: activity.Type || 'Visite',
          subtitle: activity.Groupe || '',
          date: activity.Date,
          badge: `${activity.Nombre} visiteurs`,
          color: 'bg-purple-500/20 text-purple-400'
        }
      case 'presse':
        return {
          title: activity.Sujet || 'Article',
          subtitle: activity.Media || '',
          date: activity.Date,
          badge: activity.Ton || '',
          color: activity.Ton === 'Positif' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
        }
      case 'newsletter':
        return {
          title: activity.titre || 'Newsletter',
          subtitle: activity.theme || '',
          date: activity.sent_at,
          badge: `${activity.total_recipients} destinataires`,
          color: 'bg-purple-500/20 text-purple-400'
        }
      case 'contenu-media':
        return {
          title: activity.Titre || 'Contenu',
          subtitle: activity.Type || '',
          date: activity.Date,
          badge: activity.Statut || '',
          color: activity.Statut === 'Publié' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
        }
      case 'terrains':
        return {
          title: activity.nom || 'Terrain',
          subtitle: activity.entite || '',
          date: activity.dateEmission,
          badge: activity.statut || '',
          color: 'bg-emerald-500/20 text-emerald-400'
        }
      case 'limites':
        return {
          title: activity.Site || 'Borne',
          subtitle: activity.Catégorie || '',
          date: activity.Date,
          badge: activity.Secteur || '',
          color: 'bg-blue-500/20 text-blue-400'
        }
      default:
        return {
          title: 'Activité',
          subtitle: '',
          date: '',
          badge: '',
          color: 'bg-zinc-500/20 text-zinc-400'
        }
    }
  }

  return (
    <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
      <h3 className="text-sm font-medium text-white mb-4">
        5 Dernières Entrées
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        {activities.slice(0, 5).map((activity, index) => {
          const display = getActivityDisplay(activity)
          return (
            <div
              key={index}
              className="bg-surface border border-border rounded-lg p-3 hover:border-zinc-600 transition-all"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-medium text-white truncate" title={display.title}>
                    {display.title}
                  </h4>
                  {display.subtitle && (
                    <p className="text-[10px] text-zinc-500 truncate">{display.subtitle}</p>
                  )}
                </div>
              </div>
              {display.badge && (
                <span className={`inline-block px-2 py-0.5 rounded text-[9px] ${display.color} mb-2`}>
                  {display.badge}
                </span>
              )}
              {display.date && (
                <p className="text-[9px] text-zinc-600">{display.date}</p>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
