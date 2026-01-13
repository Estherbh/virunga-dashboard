'use client'

import { useState } from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import { Line, Bar, Doughnut } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

export default function DashboardContent() {
  const [activeTab, setActiveTab] = useState('general')

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white">
              Dashboard - Parc National des Virunga
            </h1>
            <p className="text-zinc-400 mt-1">
              Suivi des activités, visites et conservation
            </p>
          </div>
        </div>

        {/* Navigation par onglets */}
        <div className="flex flex-wrap gap-2 border-b border-border pb-4">
          {[
            { id: 'general', label: 'Vue Générale', icon: '📊' },
            { id: 'activities', label: 'Activités Terrain', icon: '🚶' },
            { id: 'newsletter', label: 'Newsletter', icon: '📧' },
            { id: 'visits', label: 'Visites & Stages', icon: '👥' },
            { id: 'press', label: 'Revue de Presse', icon: '📰' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-orange-600 text-white shadow-lg'
                  : 'bg-surface text-zinc-300 hover:bg-surfaceHighlight'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Contenu selon l'onglet actif */}
        {activeTab === 'general' && (
          <div className="space-y-6">
            {/* KPIs principaux */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="text-2xl font-bold text-white">42</div>
                <div className="text-sm text-zinc-400">Total Activités</div>
              </div>
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="text-2xl font-bold text-white">156</div>
                <div className="text-sm text-zinc-400">Participants</div>
              </div>
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="text-2xl font-bold text-white">8</div>
                <div className="text-sm text-zinc-400">Visites</div>
              </div>
              <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-4">
                <div className="text-2xl font-bold text-white">234</div>
                <div className="text-sm text-zinc-400">Visiteurs</div>
              </div>
            </div>

            {/* Graphique principal */}
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Activités par Mois</h3>
              <div className="h-64">
                <Line
                  data={{
                    labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun'],
                    datasets: [{
                      label: 'Activités 2024',
                      data: [12, 15, 18, 22, 25, 28],
                      borderColor: 'rgba(249, 115, 22, 1)',
                      backgroundColor: 'rgba(249, 115, 22, 0.1)',
                      tension: 0.4,
                      fill: true
                    }, {
                      label: 'Activités 2025',
                      data: [15, 18, 22, 28, 32, 35],
                      borderColor: 'rgba(34, 197, 94, 1)',
                      backgroundColor: 'rgba(34, 197, 94, 0.1)',
                      tension: 0.4,
                      fill: true
                    }]
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { labels: { color: 'rgba(156, 163, 175, 1)' } }
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
                        ticks: { color: 'rgba(156, 163, 175, 1)' }
                      },
                      x: {
                        ticks: { color: 'rgba(156, 163, 175, 1)' }
                      }
                    }
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'activities' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-white">Activités Terrain</h2>
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-6">
              <p className="text-zinc-400">Tableau interactif des activités en cours de développement.</p>
            </div>
          </div>
        )}

        {activeTab === 'newsletter' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-white">Newsletter</h2>
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-6">
              <p className="text-zinc-400">Gestion des abonnements et campagnes en cours de développement.</p>
            </div>
          </div>
        )}

        {activeTab === 'visits' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-white">Visites & Stages</h2>
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-6">
              <p className="text-zinc-400">Suivi des visites et programmes éducatifs en cours de développement.</p>
            </div>
          </div>
        )}

        {activeTab === 'press' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-white">Revue de Presse</h2>
            <div className="bg-surfaceHighlight/50 border border-border rounded-lg p-6">
              <p className="text-zinc-400">Analyse de la couverture médiatique en cours de développement.</p>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}