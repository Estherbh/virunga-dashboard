'use client'

import React from 'react'
import { DashboardWidget } from '../../types/dashboard'
import DraggableWidget from './DraggableWidget'

interface WidgetGridProps {
  widgets: DashboardWidget[]
  isEditMode: boolean
  selectedWidgetId: string | null
  onWidgetSelect: (widgetId: string) => void
  onWidgetUpdate: (widgetId: string, x: number, y: number, w: number, h: number) => void
}

export default function WidgetGrid({
  widgets,
  isEditMode,
  selectedWidgetId,
  onWidgetSelect,
  onWidgetUpdate
}: WidgetGridProps) {
  // Système de grille simple (12 colonnes)
  const gridCols = 12
  const gridGap = 16 // 16px gap
  const gridItemHeight = 120 // hauteur de base en px

  const getWidgetStyle = (widget: DashboardWidget) => {
    const colWidth = `calc((100% - ${(gridCols - 1) * gridGap}px) / ${gridCols})`

    return {
      position: 'absolute' as const,
      left: `calc(${widget.x} * (${colWidth} + ${gridGap}px))`,
      top: `${widget.y * (gridItemHeight + gridGap)}px`,
      width: `calc(${widget.w} * (${colWidth} + ${gridGap}px) - ${gridGap}px)`,
      height: `${widget.h * gridItemHeight + (widget.h - 1) * gridGap}px`,
      minWidth: widget.minW ? `calc(${widget.minW} * (${colWidth} + ${gridGap}px) - ${gridGap}px)` : undefined,
      minHeight: widget.minH ? `${widget.minH * gridItemHeight + (widget.minH - 1) * gridGap}px` : undefined,
      maxWidth: widget.maxW ? `calc(${widget.maxW} * (${colWidth} + ${gridGap}px) - ${gridGap}px)` : undefined,
      maxHeight: widget.maxH ? `${widget.maxH * gridItemHeight + (widget.maxH - 1) * gridGap}px` : undefined,
    }
  }

  return (
    <div className="relative min-h-[600px] bg-zinc-900/20 border border-zinc-700 rounded-lg p-4">
      {widgets.length === 0 ? (
        <div className="flex items-center justify-center h-full text-zinc-500">
          <div className="text-center">
            <div className="text-6xl mb-4">📊</div>
            <h3 className="text-lg font-medium mb-2">Dashboard Vide</h3>
            <p className="text-sm">
              {isEditMode
                ? 'Cliquez sur "Ajouter Widget" pour commencer à personnaliser votre dashboard'
                : 'Aucun widget visible'
              }
            </p>
          </div>
        </div>
      ) : (
        <div className="relative">
          {widgets.map((widget) => (
            <div
              key={widget.id}
              style={getWidgetStyle(widget)}
              className="transition-all duration-200"
            >
              <DraggableWidget
                widget={widget}
                isEditMode={isEditMode}
                isSelected={selectedWidgetId === widget.id}
                onSelect={() => onWidgetSelect(widget.id)}
                onUpdate={(updates) => onWidgetUpdate(widget.id, updates.x, updates.y, updates.w, updates.h)}
              />
            </div>
          ))}
        </div>
      )}

      {/* Grille de fond en mode édition */}
      {isEditMode && (
        <div className="absolute inset-4 pointer-events-none">
          <div
            className="w-full h-full opacity-10"
            style={{
              backgroundImage: `
                linear-gradient(to right, #374151 1px, transparent 1px),
                linear-gradient(to bottom, #374151 1px, transparent 1px)
              `,
              backgroundSize: `calc((100% - ${(gridCols - 1) * gridGap}px) / ${gridCols} + ${gridGap}px) ${gridItemHeight + gridGap}px`
            }}
          />
        </div>
      )}
    </div>
  )
}