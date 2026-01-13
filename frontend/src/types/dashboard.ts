export interface DashboardWidget {
  id: string
  type: WidgetType
  title: string
  x: number
  y: number
  w: number
  h: number
  minW?: number
  minH?: number
  maxW?: number
  maxH?: number
  isVisible: boolean
  config?: WidgetConfig
}

export type WidgetType =
  | 'chart'
  | 'table'
  | 'map'
  | 'kpi'
  | 'calendar'
  | 'activity-feed'
  | 'weather'
  | 'notifications'

export interface WidgetConfig {
  // Configuration commune
  refreshInterval?: number
  showHeader?: boolean
  compact?: boolean

  // Configuration spécifique par type
  chart?: {
    type: 'line' | 'bar' | 'pie' | 'doughnut'
    dataSource: string
    period: 'day' | 'week' | 'month' | 'year'
    metrics: string[]
  }

  table?: {
    dataSource: string
    columns: string[]
    sortable: boolean
    filterable: boolean
    pageSize: number
  }

  map?: {
    center: [number, number]
    zoom: number
    showClustering: boolean
    filters: Record<string, any>
  }

  kpi?: {
    metric: string
    showTrend: boolean
    showComparison: boolean
    format: 'number' | 'percentage' | 'currency'
  }
}

export interface DashboardLayout {
  id: string
  name: string
  widgets: DashboardWidget[]
  createdBy: string
  createdAt: string
  updatedAt: string
  isDefault: boolean
  isPublic: boolean
}

export interface DashboardTemplate {
  id: string
  name: string
  description: string
  category: 'general' | 'operations' | 'monitoring' | 'reports'
  widgets: Omit<DashboardWidget, 'x' | 'y'>[]
  thumbnail?: string
}