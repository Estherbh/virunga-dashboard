'use client'

import React from 'react'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { ComparisonResult } from '../hooks/usePeriodComparison'

interface MonthlyComparisonIndicatorsProps {
  comparisons: Record<string, ComparisonResult>
  selectedMonth?: string
}

const monthNames = {
  '01': 'Janvier',
  '02': 'Février',
  '03': 'Mars',
  '04': 'Avril',
  '05': 'Mai',
  '06': 'Juin',
  '07': 'Juillet',
  '08': 'Août',
  '09': 'Septembre',
  '10': 'Octobre',
  '11': 'Novembre',
  '12': 'Décembre'
}

export default function MonthlyComparisonIndicators({
  comparisons,
  selectedMonth
}: MonthlyComparisonIndicatorsProps) {
  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="w-3 h-3" />
      case 'down':
        return <TrendingDown className="w-3 h-3" />
      default:
        return <Minus className="w-3 h-3" />
    }
  }

  const getTrendColor = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up':
        return 'text-emerald-400 bg-emerald-900/20 border-emerald-600'
      case 'down':
        return 'text-red-400 bg-red-900/20 border-red-600'
      default:
        return 'text-zinc-400 bg-zinc-900/20 border-zinc-600'
    }
  }

  const formatPercentage = (percentage: number) => {
    const sign = percentage > 0 ? '+' : ''
    return `${sign}${percentage.toFixed(1)}%`
  }

  return (
    <div className="bg-zinc-800/50 border border-zinc-700 rounded-lg p-4">
      <h4 className="text-white font-medium mb-4 flex items-center gap-2">
        <TrendingUp className="w-4 h-4 text-emerald-400" />
        Comparaisons Mensuelles 2025 vs 2024
      </h4>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
        {Object.entries(comparisons).map(([month, comparison]) => {
          const isSelected = selectedMonth === month
          const monthName = monthNames[month as keyof typeof monthNames] || month

          return (
            <div
              key={month}
              className={`border rounded-lg p-3 transition-all ${
                isSelected
                  ? 'border-emerald-500 bg-emerald-900/10'
                  : getTrendColor(comparison.trend)
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-zinc-300">
                  {monthName.slice(0, 3)}
                </span>
                <div className={`flex items-center gap-1 ${getTrendColor(comparison.trend)}`}>
                  {getTrendIcon(comparison.trend)}
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-500">2024:</span>
                  <span className="text-zinc-300">{comparison.previous}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-500">2025:</span>
                  <span className="text-zinc-300">{comparison.current}</span>
                </div>
                <div className={`text-xs font-medium ${getTrendColor(comparison.trend)}`}>
                  {formatPercentage(comparison.percentageChange)}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-4 pt-3 border-t border-zinc-700">
        <div className="flex items-center justify-center gap-6 text-xs text-zinc-500">
          <div className="flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-emerald-400" />
            <span>Augmentation</span>
          </div>
          <div className="flex items-center gap-1">
            <TrendingDown className="w-3 h-3 text-red-400" />
            <span>Diminution</span>
          </div>
          <div className="flex items-center gap-1">
            <Minus className="w-3 h-3 text-zinc-400" />
            <span>Stable</span>
          </div>
        </div>
      </div>
    </div>
  )
}