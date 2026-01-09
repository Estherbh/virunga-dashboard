'use client'

import { Download } from 'lucide-react'
import { useState } from 'react'
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { useToast } from './Toast'

interface ExportButtonProps {
  data: any[]
  filename: string
  title?: string
}

export default function ExportButton({ data, filename, title }: ExportButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  const toast = useToast()

  const exportToExcel = () => {
    try {
      const worksheet = XLSX.utils.json_to_sheet(data)
      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Données')
      XLSX.writeFile(workbook, `${filename}.xlsx`)
      toast.success(`Export Excel réussi : ${filename}.xlsx`)
      setIsOpen(false)
    } catch (error) {
      toast.error('Erreur lors de l\'export Excel')
    }
  }

  const exportToCSV = () => {
    try {
      const worksheet = XLSX.utils.json_to_sheet(data)
      const csv = XLSX.utils.sheet_to_csv(worksheet)
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = `${filename}.csv`
      link.click()
      toast.success(`Export CSV réussi : ${filename}.csv`)
      setIsOpen(false)
    } catch (error) {
      toast.error('Erreur lors de l\'export CSV')
    }
  }

  const exportToPDF = () => {
    try {
      const doc = new jsPDF()

      // Header
      doc.setFontSize(18)
      doc.text(title || filename, 14, 20)
      doc.setFontSize(10)
      doc.text(`Généré le ${new Date().toLocaleString('fr-FR')}`, 14, 28)

      // Table
      if (data.length > 0) {
        const columns = Object.keys(data[0])
        const rows = data.map(item => columns.map(col => item[col] || ''))

        autoTable(doc, {
          head: [columns],
          body: rows,
          startY: 35,
          theme: 'striped',
          styles: { fontSize: 8 },
          headStyles: { fillColor: [0, 168, 125] }, // Virunga green
        })
      }

      doc.save(`${filename}.pdf`)
      toast.success(`Export PDF réussi : ${filename}.pdf`)
      setIsOpen(false)
    } catch (error) {
      toast.error('Erreur lors de l\'export PDF')
    }
  }

  const exportToJSON = () => {
    try {
      const json = JSON.stringify(data, null, 2)
      const blob = new Blob([json], { type: 'application/json' })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = `${filename}.json`
      link.click()
      toast.success(`Export JSON réussi : ${filename}.json`)
      setIsOpen(false)
    } catch (error) {
      toast.error('Erreur lors de l\'export JSON')
    }
  }

  const copyToClipboard = () => {
    try {
      const text = JSON.stringify(data, null, 2)
      navigator.clipboard.writeText(text)
      toast.success('Données copiées dans le presse-papier !')
      setIsOpen(false)
    } catch (error) {
      toast.error('Erreur lors de la copie')
    }
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 bg-surfaceHighlight border border-border text-zinc-300 hover:text-white rounded-lg text-sm transition-colors"
      >
        <Download className="w-4 h-4" />
        Exporter
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-48 bg-surface border border-border rounded-lg shadow-xl z-50">
            <div className="py-1">
              <button
                onClick={exportToExcel}
                className="w-full text-left px-4 py-2 text-sm text-zinc-300 hover:bg-surfaceHighlight hover:text-white transition-colors"
              >
                📊 Excel (.xlsx)
              </button>
              <button
                onClick={exportToCSV}
                className="w-full text-left px-4 py-2 text-sm text-zinc-300 hover:bg-surfaceHighlight hover:text-white transition-colors"
              >
                📄 CSV
              </button>
              <button
                onClick={exportToPDF}
                className="w-full text-left px-4 py-2 text-sm text-zinc-300 hover:bg-surfaceHighlight hover:text-white transition-colors"
              >
                📕 PDF
              </button>
              <button
                onClick={exportToJSON}
                className="w-full text-left px-4 py-2 text-sm text-zinc-300 hover:bg-surfaceHighlight hover:text-white transition-colors"
              >
                🔗 JSON
              </button>
              <div className="border-t border-border my-1" />
              <button
                onClick={copyToClipboard}
                className="w-full text-left px-4 py-2 text-sm text-zinc-300 hover:bg-surfaceHighlight hover:text-white transition-colors"
              >
                📋 Copier
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
