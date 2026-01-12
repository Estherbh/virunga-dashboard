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
      className={`bg-surfaceHighlight/50 border border-border rounded-lg p-4 flex flex-col justify-between h-32 hover:border-zinc-700 transition-all duration-300 cursor-default group ${
        onClick ? 'cursor-pointer hover:scale-105 hover:shadow-xl' : 'hover:scale-102'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <span className="text-[11px] text-zinc-500 uppercase tracking-wider font-mono">
          {title}
        </span>
        <div className="text-zinc-600 group-hover:text-white transition-colors">
          {icon || (
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          )}
        </div>
      </div>

      {/* Value & Trend */}
      <div className="flex items-end justify-between">
        <div>
          <div className="text-2xl text-white font-medium tracking-tight font-mono">
            <CountUp end={value} duration={2} />
          </div>

          {/* Trend indicator */}
          {trendValue && (
            <div className={`flex items-center gap-1 mt-1 text-[10px] ${getTrendColor()}`}>
              {getTrendIcon()}
              <span>{trendValue}</span>
              <span className="text-zinc-600">{trendLabel}</span>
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
        <div className="mt-2">
          <div className="flex items-center justify-between text-[9px] text-zinc-500 mb-1">
            <span>{progressLabel || 'Objectif'}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-zinc-800 h-1 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-1000 ${
                progress >= 100 ? 'bg-emerald-500' : progress >= 75 ? 'bg-blue-500' : 'bg-white'
              }`}
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
