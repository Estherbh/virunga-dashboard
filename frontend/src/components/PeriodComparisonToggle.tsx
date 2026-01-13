'use client'

import React from 'react'
import { CalendarDays, TrendingUp, TrendingDown, Minus, BarChart3 } from 'lucide-react'
import { ComparisonPeriod } from '../hooks/usePeriodComparison'

interface PeriodComparisonToggleProps {
  selectedPeriod: ComparisonPeriod
  onPeriodChange: (period: ComparisonPeriod) => void
  overallComparison?: {
    total2024: number
    total2025: number
    difference: number
    percentageChange: number
    trend: 'up' | 'down' | 'stable'
  }
}

export default function PeriodComparisonToggle({
  selectedPeriod,
  onPeriodChange,
  overallComparison
}: PeriodComparisonToggleProps) {
  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="w-4 h-4 text-emerald-400" />
      case 'down':
        return <TrendingDown className="w-4 h-4 text-red-400" />
      default:
        return <Minus className="w-4 h-4 text-zinc-400" />
    }
  }

  const getTrendColor = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up':
        return 'text-emerald-400'
      case 'down':
        return 'text-red-400'
      default:
        return 'text-zinc-400'
    }
  }

  return (
    <div className="flex items-center justify-between bg-zinc-800/50 border border-zinc-700 rounded-lg p-4">
      {/* Titre et statistiques */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-emerald-400" />
          <span className="text-white font-medium">Comparaison Périodes</span>
        </div>

        {overallComparison && selectedPeriod === 'comparison' && (
          <div className="flex items-center gap-3 text-sm">
            <div className="flex items-center gap-1">
              <span className="text-zinc-400">2024:</span>
              <span className="text-white font-medium">{overallComparison.total2024}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-zinc-400">2025:</span>
              <span className="text-white font-medium">{overallComparison.total2025}</span>
            </div>
            <div className={`flex items-center gap-1 px-2 py-1 rounded ${getTrendColor(overallComparison.trend)} bg-zinc-700/50`}>
              {getTrendIcon(overallComparison.trend)}
              <span className="font-medium">
                {overallComparison.difference > 0 ? '+' : ''}{overallComparison.difference}
                ({overallComparison.percentageChange > 0 ? '+' : ''}{overallComparison.percentageChange.toFixed(1)}%)
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Toggle buttons */}
      <div className="flex bg-zinc-900 border border-zinc-600 rounded-lg p-1">
        <button
          onClick={() => onPeriodChange('2024')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            selectedPeriod === '2024'
              ? 'bg-zinc-700 text-white shadow-sm'
              : 'text-zinc-400 hover:text-zinc-300 hover:bg-zinc-800/50'
          }`}
        >
          <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4" />
            2024
          </div>
        </button>

        <button
          onClick={() => onPeriodChange('comparison')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            selectedPeriod === 'comparison'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-zinc-400 hover:text-zinc-300 hover:bg-zinc-800/50'
          }`}
        >
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            Comparer
          </div>
        </button>

        <button
          onClick={() => onPeriodChange('2025')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            selectedPeriod === '2025'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-zinc-400 hover:text-zinc-300 hover:bg-zinc-800/50'
          }`}
        >
          <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4" />
            2025
          </div>
        </button>
      </div>

      {/* Légende pour le mode comparaison */}
      {selectedPeriod === 'comparison' && (
        <div className="text-xs text-zinc-500 flex items-center gap-4">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-gray-400 rounded"></div>
            <span>2024</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-emerald-400 rounded"></div>
            <span>2025</span>
          </div>
        </div>
      )}
    </div>
  )
}