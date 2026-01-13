'use client'

import React, { useState } from 'react'
import { useDraggable } from '@dnd-kit/core'
import { DashboardWidget } from '../../types/dashboard'
import WidgetContent from './WidgetContent'
import { GripVertical, Settings, Copy, Trash2 } from 'lucide-react'

interface DraggableWidgetProps {
  widget: DashboardWidget
  isEditMode?: boolean
  isSelected?: boolean
  isDragging?: boolean
  onSelect: () => void
  onUpdate?: (updates: { x: number; y: number; w: number; h: number }) => void
}

export default function DraggableWidget({
  widget,
  isEditMode = false,
  isSelected = false,
  isDragging = false,
  onSelect,
  onUpdate
}: DraggableWidgetProps) {
  const [isResizing, setIsResizing] = useState(false)

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging: dndIsDragging,
  } = useDraggable({
    id: widget.id,
    disabled: !isEditMode
  })

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        bg-zinc-800/90 backdrop-blur-sm border rounded-lg overflow-hidden transition-all duration-200
        ${isSelected ? 'border-emerald-500 shadow-lg shadow-emerald-500/20' : 'border-zinc-700'}
        ${dndIsDragging || isDragging ? 'opacity-50 scale-105' : 'hover:shadow-md'}
        ${isEditMode ? 'cursor-move' : ''}
      `}
      onClick={onSelect}
    >
      {/* Header du widget */}
      <div className="flex items-center justify-between p-3 border-b border-zinc-700">
        <h3 className="text-sm font-medium text-white truncate">{widget.title}</h3>

        {isEditMode && (
          <div className="flex items-center gap-1">
            {/* Poignée de drag */}
            <div
              {...listeners}
              {...attributes}
              className="p-1 text-zinc-400 hover:text-white cursor-move"
              title="Déplacer le widget"
            >
              <GripVertical className="w-4 h-4" />
            </div>

            {/* Actions du widget */}
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                className="p-1 text-zinc-400 hover:text-white"
                title="Paramètres"
              >
                <Settings className="w-3 h-3" />
              </button>
              <button
                className="p-1 text-zinc-400 hover:text-white"
                title="Dupliquer"
              >
                <Copy className="w-3 h-3" />
              </button>
              <button
                className="p-1 text-zinc-400 hover:text-red-400"
                title="Supprimer"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Contenu du widget */}
      <div className="p-4 h-full">
        <WidgetContent
          widget={widget}
          isEditMode={isEditMode}
          isResizing={isResizing}
        />
      </div>

      {/* Indicateurs de redimensionnement */}
      {isEditMode && (
        <>
          {/* Poignées de redimensionnement */}
          <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-600 rounded-full border-2 border-zinc-900 cursor-se-resize opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="w-full h-full flex items-center justify-center">
              <div className="w-2 h-2 border-r border-b border-white"></div>
            </div>
          </div>

          {/* Overlay de sélection */}
          {isSelected && (
            <div className="absolute inset-0 border-2 border-emerald-500 rounded-lg pointer-events-none">
              <div className="absolute -top-2 -left-2 w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center">
                <div className="w-2 h-2 bg-white rounded-full"></div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}