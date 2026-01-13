'use client'

import React from 'react'
import { DashboardWidget, WidgetType } from '../../types/dashboard'
import { Line, Bar, Doughnut } from 'react-chartjs-2'

// Composants de démonstration pour chaque type de widget
const KPIWidget: React.FC<{ widget: DashboardWidget }> = ({ widget }) => {
  const value = Math.floor(Math.random() * 1000) + 100
  const trend = Math.random() > 0.5 ? 'up' : 'down'
  const trendValue = Math.floor(Math.random() * 20) + 5

  return (
    <div className="text-center">
      <div className="text-3xl font-bold text-emerald-400 mb-2">
        {value.toLocaleString()}
      </div>
      <div className={`text-sm flex items-center justify-center gap-1 ${
        trend === 'up' ? 'text-green-400' : 'text-red-400'
      }`}>
        {trend === 'up' ? '↗' : '↘'} {trendValue}% vs période précédente
      </div>
      <div className="text-xs text-zinc-400 mt-1">{widget.title}</div>
    </div>
  )
}

const ChartWidget: React.FC<{ widget: DashboardWidget }> = ({ widget }) => {
  const data = {
    labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun'],
    datasets: [{
      label: 'Activités',
      data: [65, 59, 80, 81, 56, 72],
      borderColor: 'rgb(34, 197, 94)',
      backgroundColor: 'rgba(34, 197, 94, 0.1)',
      fill: true,
    }]
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(255, 255, 255, 0.03)' },
        ticks: { color: '#71717a', font: { size: 10 } }
      },
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.03)' },
        ticks: { color: '#71717a', font: { size: 10 } }
      }
    }
  }

  return (
    <div className="h-full">
      <Line data={data} options={options} />
    </div>
  )
}

const TableWidget: React.FC<{ widget: DashboardWidget }> = ({ widget }) => {
  const sampleData = [
    { date: '2024-12-15', type: 'Patrouille', sector: 'Nord', status: 'Terminé' },
    { date: '2024-12-14', type: 'Visite', sector: 'Centre', status: 'En cours' },
    { date: '2024-12-13', type: 'Intervention', sector: 'Sud', status: 'Planifié' },
  ]

  const columns = ['date', 'type', 'sector', 'status']

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-zinc-700">
            {columns.map((col: string) => (
              <th key={col} className="text-left py-1 px-2 text-zinc-400 font-medium">
                {col.charAt(0).toUpperCase() + col.slice(1)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sampleData.map((row, index) => (
            <tr key={index} className="border-b border-zinc-800">
              {columns.map((col: string) => (
                <td key={col} className="py-1 px-2 text-zinc-300">
                  {row[col as keyof typeof row]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const MapWidget: React.FC<{ widget: DashboardWidget }> = ({ widget }) => {
  return (
    <div className="h-full bg-zinc-900/50 rounded border border-zinc-700 flex items-center justify-center">
      <div className="text-center text-zinc-400">
        <div className="text-2xl mb-2">🗺️</div>
        <div className="text-sm">Carte interactive</div>
        <div className="text-xs opacity-50">Zoom: 10</div>
      </div>
    </div>
  )
}

const CalendarWidget: React.FC<{ widget: DashboardWidget }> = ({ widget }) => {
  const today = new Date()
  const currentMonth = today.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })

  return (
    <div className="text-center">
      <div className="text-lg font-semibold text-white mb-2">{currentMonth}</div>
      <div className="grid grid-cols-7 gap-1 text-xs">
        {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(day => (
          <div key={day} className="text-zinc-400 font-medium p-1">{day}</div>
        ))}
        {Array.from({ length: 31 }, (_, i) => (
          <div
            key={i}
            className={`p-1 ${
              i + 1 === today.getDate()
                ? 'bg-emerald-600 text-white rounded'
                : 'text-zinc-300 hover:bg-zinc-700 rounded'
            }`}
          >
            {i + 1}
          </div>
        ))}
      </div>
    </div>
  )
}

const ActivityFeedWidget: React.FC<{ widget: DashboardWidget }> = ({ widget }) => {
  const activities = [
    { time: '14:30', action: 'Patrouille terminée', sector: 'Nord' },
    { time: '13:15', action: 'Visite VIP', sector: 'Centre' },
    { time: '11:45', action: 'Intervention médicale', sector: 'Sud' },
    { time: '09:20', action: 'Contrôle frontière', sector: 'Est' },
  ]

  return (
    <div className="space-y-2">
      {activities.map((activity, index) => (
        <div key={index} className="flex items-center gap-2 text-xs">
          <div className="text-zinc-400 w-12">{activity.time}</div>
          <div className="flex-1">
            <div className="text-white">{activity.action}</div>
            <div className="text-zinc-500">{activity.sector}</div>
          </div>
        </div>
      ))}
    </div>
  )
}

const WeatherWidget: React.FC<{ widget: DashboardWidget }> = ({ widget }) => (
  <div className="text-center">
    <div className="text-4xl mb-2">☀️</div>
    <div className="text-lg font-medium text-zinc-300">22°C</div>
    <div className="text-sm text-zinc-400">Ensoleillé</div>
  </div>
)

const NotificationsWidget: React.FC<{ widget: DashboardWidget }> = ({ widget }) => (
  <div className="space-y-2">
    <div className="text-sm text-zinc-300">🔔 Nouvelle alerte</div>
    <div className="text-sm text-zinc-300">📧 Rapport généré</div>
    <div className="text-sm text-zinc-300">⚠️ Maintenance prévue</div>
  </div>
)

const widgetComponents: Record<WidgetType, React.ComponentType<{ widget: DashboardWidget }>> = {
  kpi: KPIWidget,
  chart: ChartWidget,
  table: TableWidget,
  map: MapWidget,
  calendar: CalendarWidget,
  'activity-feed': ActivityFeedWidget,
  weather: WeatherWidget,
  notifications: NotificationsWidget,
}

interface WidgetContentProps {
  widget: DashboardWidget
  isEditMode: boolean
  isResizing: boolean
}

export default function WidgetContent({ widget, isEditMode, isResizing }: WidgetContentProps) {
  const WidgetComponent = widgetComponents[widget.type]

  if (!WidgetComponent) {
    return (
      <div className="flex items-center justify-center h-full text-zinc-400">
        <div className="text-center">
          <div className="text-2xl mb-2">❓</div>
          <div className="text-sm">Type de widget inconnu</div>
          <div className="text-xs opacity-50">{widget.type}</div>
        </div>
      </div>
    )
  }

  return (
    <div className={`h-full ${isResizing ? 'pointer-events-none' : ''}`}>
      <WidgetComponent widget={widget} />
    </div>
  )
}