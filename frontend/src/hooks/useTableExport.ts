'use client'

import { useState } from 'react'
import { utils as xlsxUtils, writeFile as xlsxWriteFile } from 'xlsx'

export type ExportFormat = 'csv' | 'excel' | 'json'

export interface ExportOptions {
  filename?: string
  includeMetadata?: boolean
  dateFormat?: string
  filters?: any[]
  sortBy?: any[]
}

export interface ExportData {
  headers: string[]
  rows: any[][]
  metadata?: Record<string, any>
}

export function useTableExport() {
  const [isExporting, setIsExporting] = useState(false)

  const prepareExportData = (
    data: any[],
    columns: any[],
    options: ExportOptions = {}
  ): ExportData => {
    // Préparer les en-têtes
    const headers = columns.map(col => col.header || col.id)

    // Préparer les données
    const rows = data.map(row =>
      columns.map(col => {
        const value = row[col.id]
        // Formater les valeurs selon le type
        if (col.type === 'date' && value) {
          return new Date(value).toLocaleDateString('fr-FR', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
          })
        }
        if (col.type === 'number' && typeof value === 'number') {
          return value.toLocaleString('fr-FR')
        }
        return value || ''
      })
    )

    // Métadonnées
    const metadata = options.includeMetadata ? {
      exportDate: new Date().toISOString(),
      totalRows: data.length,
      filters: options.filters || [],
      sortBy: options.sortBy || [],
      exportedBy: 'Virunga Dashboard'
    } : undefined

    return { headers, rows, metadata }
  }

  const exportToCsv = async (exportData: ExportData, filename: string = 'export') => {
    setIsExporting(true)
    try {
      // Ajouter les métadonnées si demandées
      let csvData = exportData.rows
      if (exportData.metadata) {
        const metadataRows = [
          ['--- METADATA ---'],
          ['Date d\'export', exportData.metadata.exportDate],
          ['Nombre de lignes', exportData.metadata.totalRows],
          ['Filtres appliqués', JSON.stringify(exportData.metadata.filters)],
          ['Tri appliqué', JSON.stringify(exportData.metadata.sortBy)],
          ['Exporté par', exportData.metadata.exportedBy],
          ['--- DONNEES ---'],
          []
        ]
        csvData = [...metadataRows, exportData.headers, ...exportData.rows]
      } else {
        csvData = [exportData.headers, ...exportData.rows]
      }

      // Convertir en CSV
      const csvContent = csvData.map(row =>
        row.map(cell => `"${String(cell || '').replace(/"/g, '""')}"`).join(';')
      ).join('\n')

      // Télécharger le fichier
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      if (link.download !== undefined) {
        const url = URL.createObjectURL(blob)
        link.setAttribute('href', url)
        link.setAttribute('download', `${filename}.csv`)
        link.style.visibility = 'hidden'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      }
    } catch (error) {
      console.error('Erreur export CSV:', error)
      throw error
    } finally {
      setIsExporting(false)
    }
  }

  const exportToExcel = async (exportData: ExportData, filename: string = 'export') => {
    setIsExporting(true)
    try {
      const worksheetData = []

      // Ajouter les métadonnées si demandées
      if (exportData.metadata) {
        worksheetData.push(['--- METADATA ---'])
        worksheetData.push(['Date d\'export', exportData.metadata.exportDate])
        worksheetData.push(['Nombre de lignes', exportData.metadata.totalRows])
        worksheetData.push(['Filtres appliqués', JSON.stringify(exportData.metadata.filters)])
        worksheetData.push(['Tri appliqué', JSON.stringify(exportData.metadata.sortBy)])
        worksheetData.push(['Exporté par', exportData.metadata.exportedBy])
        worksheetData.push(['--- DONNEES ---'])
        worksheetData.push([])
      }

      // Ajouter les en-têtes et données
      worksheetData.push(exportData.headers)
      worksheetData.push(...exportData.rows)

      const worksheet = xlsxUtils.aoa_to_sheet(worksheetData)

      // Style de base
      if (worksheet['!cols']) {
        worksheet['!cols'] = exportData.headers.map(() => ({ width: 15 }))
      }

      const workbook = xlsxUtils.book_new()
      xlsxUtils.book_append_sheet(workbook, worksheet, 'Données')

      xlsxWriteFile(workbook, `${filename}.xlsx`)
    } catch (error) {
      console.error('Erreur export Excel:', error)
      throw error
    } finally {
      setIsExporting(false)
    }
  }

  const exportToJson = async (exportData: ExportData, filename: string = 'export') => {
    setIsExporting(true)
    try {
      const jsonData = {
        metadata: exportData.metadata || {},
        headers: exportData.headers,
        data: exportData.rows.map(row =>
          exportData.headers.reduce((obj, header, index) => {
            obj[header] = row[index]
            return obj
          }, {} as Record<string, any>)
        )
      }

      const blob = new Blob([JSON.stringify(jsonData, null, 2)], {
        type: 'application/json'
      })

      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${filename}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Erreur export JSON:', error)
      throw error
    } finally {
      setIsExporting(false)
    }
  }

  const exportData = async (
    data: any[],
    columns: any[],
    format: ExportFormat,
    options: ExportOptions = {}
  ) => {
    const exportData = prepareExportData(data, columns, options)
    const filename = options.filename || `virunga-export-${new Date().toISOString().split('T')[0]}`

    switch (format) {
      case 'csv':
        await exportToCsv(exportData, filename)
        break
      case 'excel':
        await exportToExcel(exportData, filename)
        break
      case 'json':
        await exportToJson(exportData, filename)
        break
      default:
        throw new Error(`Format d'export non supporté: ${format}`)
    }
  }

  return {
    isExporting,
    exportData,
    exportToCsv,
    exportToExcel,
    exportToJson
  }
}