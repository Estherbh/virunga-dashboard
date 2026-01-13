'use client'

import React, { useState } from 'react'
import { Download, FileText, FileSpreadsheet, FileJson, Loader2 } from 'lucide-react'
import { ExportFormat } from '../../hooks/useTableExport'

interface TableExportProps {
  onExport: (format: ExportFormat) => Promise<void>
  isExporting: boolean
  disabled?: boolean
}

export default function TableExport({ onExport, isExporting, disabled }: TableExportProps) {
  const [showOptions, setShowOptions] = useState(false)

  const exportOptions = [
    {
      format: 'csv' as ExportFormat,
      label: 'CSV',
      description: 'Format Excel/Spreadsheet',
      icon: FileSpreadsheet,
      color: 'text-green-400'
    },
    {
      format: 'excel' as ExportFormat,
      label: 'Excel',
      description: 'Feuille de calcul .xlsx',
      icon: FileSpreadsheet,
      color: 'text-blue-400'
    },
    {
      format: 'json' as ExportFormat,
      label: 'JSON',
      description: 'Format données structuré',
      icon: FileJson,
      color: 'text-yellow-400'
    }
  ]

  const handleExport = async (format: ExportFormat) => {
    try {
      await onExport(format)
      setShowOptions(false)
    } catch (error) {
      console.error('Erreur export:', error)
    }
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowOptions(!showOptions)}
        disabled={disabled || isExporting}
        className="flex items-center gap-2 px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        title="Exporter les données"
      >
        {isExporting ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Download className="w-4 h-4" />
        )}
        <span className="hidden sm:inline">Exporter</span>
      </button>

      {showOptions && (
        <div className="absolute top-full right-0 z-50 mt-1 w-64 bg-zinc-800 border border-zinc-700 rounded-lg shadow-lg overflow-hidden">
          <div className="p-2">
            <h4 className="text-sm font-medium text-white mb-2 px-2">Format d'export</h4>
            <div className="space-y-1">
              {exportOptions.map((option) => {
                const Icon = option.icon
                return (
                  <button
                    key={option.format}
                    onClick={() => handleExport(option.format)}
                    disabled={isExporting}
                    className="w-full flex items-center gap-3 p-2 rounded hover:bg-zinc-700 transition-colors text-left disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Icon className={`w-5 h-5 ${option.color}`} />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-white truncate">
                        {option.label}
                      </div>
                      <div className="text-xs text-zinc-400 truncate">
                        {option.description}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="border-t border-zinc-700 p-2">
            <p className="text-xs text-zinc-500">
              Les données exportées incluent les filtres et tris actuels
            </p>
          </div>
        </div>
      )}
    </div>
  )
}