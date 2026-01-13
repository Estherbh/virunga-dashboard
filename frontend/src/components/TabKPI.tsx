'use client'

import CountUp from '@/components/CountUp'

interface TabKPIProps {
  metrics: {
    label: string
    value: number | string
    trend?: 'up' | 'down' | 'stable'
    trendValue?: string
    icon?: string
  }[]
}

export default function TabKPI({ metrics }: TabKPIProps) {
  if (!metrics || metrics.length === 0) return null;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      {metrics.map((kpi, index) => (
        <div
          key={index}
          className="bg-surfaceHighlight/50 border border-border rounded-lg p-4 hover:border-zinc-700 transition-all"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-zinc-400">{kpi.label}</span>
            {kpi.icon && <div className="text-zinc-500">{kpi.icon}</div>}
          </div>
          <div className="text-2xl font-bold text-white mb-1 font-mono">
            {typeof kpi.value === 'number' ? <CountUp end={kpi.value} duration={1.5} /> : kpi.value}
          </div>
          {kpi.trend && kpi.trendValue && (
            <div className={`text-xs ${
              kpi.trend === 'up' ? 'text-emerald-400' : 
              kpi.trend === 'down' ? 'text-red-400' : 
              'text-zinc-400'
            }`}>
              {kpi.trend === 'up' ? '↗' : kpi.trend === 'down' ? '↘' : '→'} {kpi.trendValue}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
