'use client'

import { useState, useEffect, useCallback } from 'react'
import { DashboardWidget, DashboardLayout, DashboardTemplate, WidgetType } from '../types/dashboard'
import { TrendingUp, BarChart3, Table, Map, Calendar, Activity } from 'lucide-react'

export function useDashboard(initialLayout?: DashboardLayout) {
  const [currentLayout, setCurrentLayout] = useState<DashboardLayout>(
    initialLayout || {
      id: 'default',
      name: 'Dashboard par défaut',
      widgets: [],
      createdBy: 'system',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDefault: true,
      isPublic: false
    }
  )

  const [isEditMode, setIsEditMode] = useState(false)
  const [selectedWidget, setSelectedWidget] = useState<string | null>(null)
  const [savedLayouts, setSavedLayouts] = useState<DashboardLayout[]>([])

  // Charger les layouts sauvegardés
  useEffect(() => {
    const loadSavedLayouts = () => {
      try {
        const saved = localStorage.getItem('dashboard-layouts')
        if (saved) {
          const layouts = JSON.parse(saved)
          setSavedLayouts(layouts)
        }
      } catch (error) {
        console.error('Erreur chargement layouts:', error)
      }
    }
    loadSavedLayouts()
  }, [])

  // Sauvegarder le layout actuel
  const saveLayout = useCallback((name: string, isDefault = false) => {
    const newLayout: DashboardLayout = {
      ...currentLayout,
      id: `layout-${Date.now()}`,
      name,
      updatedAt: new Date().toISOString(),
      isDefault
    }

    const updatedLayouts = [...savedLayouts.filter(l => l.id !== newLayout.id), newLayout]
    setSavedLayouts(updatedLayouts)

    try {
      localStorage.setItem('dashboard-layouts', JSON.stringify(updatedLayouts))
    } catch (error) {
      console.error('Erreur sauvegarde layout:', error)
    }

    return newLayout
  }, [currentLayout, savedLayouts])

  // Charger un layout sauvegardé
  const loadLayout = useCallback((layoutId: string) => {
    const layout = savedLayouts.find(l => l.id === layoutId)
    if (layout) {
      setCurrentLayout(layout)
      return true
    }
    return false
  }, [savedLayouts])

  // Supprimer un layout
  const deleteLayout = useCallback((layoutId: string) => {
    const updatedLayouts = savedLayouts.filter(l => l.id !== layoutId)
    setSavedLayouts(updatedLayouts)

    try {
      localStorage.setItem('dashboard-layouts', JSON.stringify(updatedLayouts))
    } catch (error) {
      console.error('Erreur suppression layout:', error)
    }
  }, [savedLayouts])

  // Ajouter un widget
  const addWidget = useCallback((widget: Omit<DashboardWidget, 'id' | 'x' | 'y'>) => {
    const newWidget: DashboardWidget = {
      ...widget,
      id: `widget-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      x: 0,
      y: 0
    }

    setCurrentLayout(prev => ({
      ...prev,
      widgets: [...prev.widgets, newWidget],
      updatedAt: new Date().toISOString()
    }))
  }, [])

  // Supprimer un widget
  const removeWidget = useCallback((widgetId: string) => {
    setCurrentLayout(prev => ({
      ...prev,
      widgets: prev.widgets.filter(w => w.id !== widgetId),
      updatedAt: new Date().toISOString()
    }))
  }, [])

  // Mettre à jour la position/taille d'un widget
  const updateWidgetPosition = useCallback((widgetId: string, x: number, y: number, w: number, h: number) => {
    setCurrentLayout(prev => ({
      ...prev,
      widgets: prev.widgets.map(widget =>
        widget.id === widgetId ? { ...widget, x, y, w, h } : widget
      ),
      updatedAt: new Date().toISOString()
    }))
  }, [])

  // Mettre à jour la configuration d'un widget
  const updateWidgetConfig = useCallback((widgetId: string, config: Partial<DashboardWidget['config']>) => {
    setCurrentLayout(prev => ({
      ...prev,
      widgets: prev.widgets.map(widget =>
        widget.id === widgetId
          ? { ...widget, config: { ...widget.config, ...config } }
          : widget
      ),
      updatedAt: new Date().toISOString()
    }))
  }, [])

  // Basculer la visibilité d'un widget
  const toggleWidgetVisibility = useCallback((widgetId: string) => {
    setCurrentLayout(prev => ({
      ...prev,
      widgets: prev.widgets.map(widget =>
        widget.id === widgetId
          ? { ...widget, isVisible: !widget.isVisible }
          : widget
      ),
      updatedAt: new Date().toISOString()
    }))
  }, [])

  // Dupliquer un widget
  const duplicateWidget = useCallback((widgetId: string) => {
    const widget = currentLayout.widgets.find(w => w.id === widgetId)
    if (widget) {
      const newWidget: DashboardWidget = {
        ...widget,
        id: `widget-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        title: `${widget.title} (Copie)`,
        x: widget.x + 1,
        y: widget.y + 1
      }

      setCurrentLayout(prev => ({
        ...prev,
        widgets: [...prev.widgets, newWidget],
        updatedAt: new Date().toISOString()
      }))
    }
  }, [currentLayout.widgets])

  // Obtenir les widgets visibles
  const visibleWidgets = currentLayout.widgets.filter(w => w.isVisible)

  // Templates de widgets prédéfinis
  const widgetTemplates = [
    {
      type: 'kpi' as WidgetType,
      title: 'Activités du Jour',
      description: 'Affiche une métrique importante avec tendance',
      icon: TrendingUp,
      defaultSize: { w: 3, h: 2 },
      config: {
        metric: 'daily_activities',
        showTrend: true,
        showComparison: true
      }
    },
    {
      type: 'chart' as WidgetType,
      title: 'Évolution Mensuelle',
      description: 'Visualisation de données sous forme de graphique',
      icon: BarChart3,
      defaultSize: { w: 6, h: 4 },
      config: {
        type: 'line',
        dataSource: 'activities',
        period: 'month',
        metrics: ['count']
      }
    },
    {
      type: 'table' as WidgetType,
      title: 'Activités Récentes',
      description: 'Données tabulaires avec tri et filtres',
      icon: Table,
      defaultSize: { w: 6, h: 4 },
      config: {
        dataSource: 'activities',
        columns: ['date', 'type', 'sector', 'status'],
        sortable: true,
        filterable: true,
        pageSize: 10
      }
    },
    {
      type: 'map' as WidgetType,
      title: 'Carte des Activités',
      description: 'Carte interactive avec points d\'intérêt',
      icon: Map,
      defaultSize: { w: 6, h: 5 },
      config: {
        center: [-1.9403, 29.8739],
        zoom: 10,
        showClustering: true
      }
    },
    {
      type: 'calendar' as WidgetType,
      title: 'Calendrier',
      description: 'Vue calendrier des événements',
      icon: Calendar,
      defaultSize: { w: 4, h: 4 },
      config: {}
    },
    {
      type: 'activity-feed' as WidgetType,
      title: 'Flux d\'Activités',
      description: 'Liste des dernières activités',
      icon: Activity,
      defaultSize: { w: 4, h: 4 },
      config: {
        refreshInterval: 30000 // 30 secondes
      }
    }
  ]

  return {
    currentLayout,
    isEditMode,
    setIsEditMode,
    selectedWidget,
    setSelectedWidget,
    savedLayouts,
    visibleWidgets,

    // Actions
    saveLayout,
    loadLayout,
    deleteLayout,
    addWidget,
    removeWidget,
    updateWidgetPosition,
    updateWidgetConfig,
    toggleWidgetVisibility,
    duplicateWidget,

    // Templates
    widgetTemplates
  }
}