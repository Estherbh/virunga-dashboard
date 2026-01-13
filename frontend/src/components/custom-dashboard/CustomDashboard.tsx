'use client'

import React, { useState } from 'react'
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
} from '@dnd-kit/sortable'
import { createPortal } from 'react-dom'
import { useDashboard } from '../../hooks/useDashboard'
import { DashboardWidget, WidgetType } from '../../types/dashboard'
import DashboardToolbar from './DashboardToolbar'
import WidgetGrid from './WidgetGrid'
import WidgetLibrary from './WidgetLibrary'
import WidgetEditor from './WidgetEditor'
import LayoutManager from './LayoutManager'
import DraggableWidget from './DraggableWidget'

interface CustomDashboardProps {
  className?: string
}

export default function CustomDashboard({ className = '' }: CustomDashboardProps) {
  const {
    currentLayout,
    isEditMode,
    setIsEditMode,
    selectedWidget,
    setSelectedWidget,
    visibleWidgets,
    addWidget,
    removeWidget,
    updateWidgetPosition,
    updateWidgetConfig,
    saveLayout,
    widgetTemplates
  } = useDashboard()

  const [activeId, setActiveId] = useState<string | null>(null)
  const [showWidgetLibrary, setShowWidgetLibrary] = useState(false)
  const [showLayoutManager, setShowLayoutManager] = useState(false)
  const [draggedWidget, setDraggedWidget] = useState<DashboardWidget | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event
    setActiveId(active.id as string)

    // Trouver le widget en cours de drag
    const widget = visibleWidgets.find(w => w.id === active.id)
    setDraggedWidget(widget || null)
  }

  const handleDragOver = (event: DragOverEvent) => {
    // Logique pour le drag over si nécessaire
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (!over) {
      setActiveId(null)
      setDraggedWidget(null)
      return
    }

    const activeId = active.id as string
    const overId = over.id as string

    // Si on dépose sur une zone de drop pour supprimer
    if (overId === 'delete-zone') {
      removeWidget(activeId)
    }
    // Si c'est un réarrangement dans la grille
    else if (visibleWidgets.find(w => w.id === activeId) && visibleWidgets.find(w => w.id === overId)) {
      const oldIndex = visibleWidgets.findIndex(w => w.id === activeId)
      const newIndex = visibleWidgets.findIndex(w => w.id === overId)

      if (oldIndex !== newIndex) {
        // Ici on pourrait implémenter une logique de réarrangement
        // Pour l'instant, on ne fait rien car GridLayout gère la position
      }
    }

    setActiveId(null)
    setDraggedWidget(null)
  }

  const handleWidgetSelect = (widgetId: string) => {
    setSelectedWidget(selectedWidget === widgetId ? null : widgetId)
  }

  const handleSaveLayout = () => {
    const layoutName = prompt('Nom du layout:', currentLayout.name)
    if (layoutName) {
      saveLayout(layoutName)
    }
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Toolbar */}
      <DashboardToolbar
        isEditMode={isEditMode}
        onToggleEditMode={() => setIsEditMode(!isEditMode)}
        onAddWidget={() => setShowWidgetLibrary(true)}
        onSaveLayout={handleSaveLayout}
        onManageLayouts={() => setShowLayoutManager(true)}
        layoutName={currentLayout.name}
      />

      {/* Zone de suppression en mode édition */}
      {isEditMode && (
        <div
          id="delete-zone"
          className="h-16 bg-red-900/20 border-2 border-dashed border-red-500 rounded-lg flex items-center justify-center text-red-400"
        >
          🗑️ Glissez un widget ici pour le supprimer
        </div>
      )}

      {/* Contexte de drag & drop */}
      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        {/* Grille des widgets */}
        <WidgetGrid
          widgets={visibleWidgets}
          isEditMode={isEditMode}
          selectedWidgetId={selectedWidget}
          onWidgetSelect={handleWidgetSelect}
          onWidgetUpdate={updateWidgetPosition}
        />

        {/* Overlay de drag */}
        {createPortal(
          <DragOverlay>
            {draggedWidget ? (
              <DraggableWidget
                widget={draggedWidget}
                isDragging={true}
                isSelected={false}
                onSelect={() => {}}
              />
            ) : null}
          </DragOverlay>,
          document.body
        )}
      </DndContext>

      {/* Bibliothèque de widgets */}
      {showWidgetLibrary && (
        <WidgetLibrary
          templates={widgetTemplates}
          onAddWidget={addWidget}
          onClose={() => setShowWidgetLibrary(false)}
        />
      )}

      {/* Éditeur de widget */}
      {selectedWidget && isEditMode && (
        <WidgetEditor
          widget={visibleWidgets.find(w => w.id === selectedWidget)!}
          onUpdateConfig={(config) => updateWidgetConfig(selectedWidget, config)}
          onClose={() => setSelectedWidget(null)}
        />
      )}

      {/* Gestionnaire de layouts */}
      {showLayoutManager && (
        <LayoutManager
          onClose={() => setShowLayoutManager(false)}
        />
      )}
    </div>
  )
}