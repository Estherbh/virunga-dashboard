'use client'

import { ReactNode } from 'react'
import CountUp from './CountUp'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface KPICardProps {
  title: string
  value: number
  icon?: ReactNode
  trend?: 'up' | 'down' | 'neutral'
  trendValue?: string
  trendLabel?: string
  progress?: number
  progressLabel?: string
  sparklineData?: number[]
  onClick?: () => void
}

export default function KPICard({
  title,
  value,
  icon,
  trend = 'neutral',
  trendValue,
  trendLabel = 'ce mois',
  progress,
  progressLabel,
  sparklineData = [],
  onClick
}: KPICardProps) {
  const getTrendIcon = () => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="w-3 h-3" />
      case 'down':
        return <TrendingDown className="w-3 h-3" />
      default:
        return <Minus className="w-3 h-3" />
    }
  }

  const getTrendColor = () => {
    switch (trend) {
      case 'up':
        return 'text-emerald-500'
      case 'down':
        return 'text-red-500'
      default:
        return 'text-zinc-500'
    }
  }

  // Generate SVG path for sparkline
  const generateSparklinePath = () => {
    if (sparklineData.length === 0) return ''

    const width = 80
    const height = 20
    const max = Math.max(...sparklineData)
    const min = Math.min(...sparklineData)
    const range = max - min || 1

    const points = sparklineData.map((value, index) => {
      const x = (index / (sparklineData.length - 1)) * width
      const y = height - ((value - min) / range) * height
      return `${x},${y}`
    })

    return `M ${points.join(' L ')}`
  }

  return (
    <div
      onClick={onClick}
      className={`stat-card bg-gradient-to-br from-emerald-900/20 to-green-900/20 backdrop-blur-sm border-2 border-emerald-500/30 rounded-2xl p-6 flex flex-col justify-between h-40 hover:border-emerald-400 transition-all duration-500 cursor-default group shadow-lg hover:shadow-emerald-500/30 animate-fade-in-up ${
        onClick ? 'cursor-pointer hover:scale-105 hover:shadow-2xl hover:shadow-emerald-500/50' : ''
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <span className="text-xs text-emerald-300/80 uppercase tracking-wider font-semibold">
          {title}
        </span>
        <div className="text-emerald-400 group-hover:text-emerald-300 group-hover:scale-125 transition-all duration-300 icon">
          {icon || (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          )}
        </div>
      </div>

      {/* Value & Trend */}
      <div className="flex items-end justify-between">
        <div>
          <div className="text-4xl text-white font-bold tracking-tight drop-shadow-lg group-hover:text-emerald-100 transition-colors duration-300">
            <CountUp end={value} duration={2} />
          </div>

          {/* Trend indicator */}
          {trendValue && (
            <div className={`flex items-center gap-1.5 mt-2 text-xs font-semibold ${getTrendColor()}`}>
              {getTrendIcon()}
              <span>{trendValue}</span>
              <span className="text-emerald-400/60">{trendLabel}</span>
            </div>
          )}
        </div>

        {/* Sparkline */}
        {sparklineData.length > 0 && (
          <svg width="80" height="20" className="opacity-60">
            <path
              d={generateSparklinePath()}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className={getTrendColor()}
            />
          </svg>
        )}
      </div>

      {/* Progress bar */}
      {progress !== undefined && (
        <div className="mt-3">
          <div className="flex items-center justify-between text-xs text-emerald-300/80 mb-2 font-semibold">
            <span>{progressLabel || 'Objectif'}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-emerald-950/50 h-2 rounded-full overflow-hidden border border-emerald-500/30">
            <div
              className={`h-full transition-all duration-1000 animate-shimmer ${
                progress >= 100 ? 'bg-gradient-to-r from-emerald-500 to-green-400' : progress >= 75 ? 'bg-gradient-to-r from-emerald-600 to-emerald-400' : 'bg-gradient-to-r from-orange-500 to-orange-400'
              }`}
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
