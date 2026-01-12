'use client'

import { Download, Check } from 'lucide-react'
import { useState } from 'react'
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { useToast } from './Toast'

interface AnimatedExportButtonProps {
  data: any[]
  filename: string
  title?: string
}

export default function AnimatedExportButton({ data, filename, title }: AnimatedExportButtonProps) {
  const [isDownloading, setIsDownloading] = useState(false)
  const [isComplete, setIsComplete] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const toast = useToast()

  const handleExport = async (exportFn: () => void) => {
    setIsDownloading(true)
    setShowMenu(false)

    // Simulate download animation
    setTimeout(() => {
      exportFn()
      setIsComplete(true)
      setTimeout(() => {
        setIsDownloading(false)
        setIsComplete(false)
      }, 3500)
    }, 400)
  }

  const exportToExcel = () => {
    try {
      const worksheet = XLSX.utils.json_to_sheet(data)
      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Données')
      XLSX.writeFile(workbook, `${filename}.xlsx`)
      toast.success(`Export Excel réussi : ${filename}.xlsx`)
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
    } catch (error) {
      toast.error('Erreur lors de l\'export CSV')
    }
  }

  const exportToPDF = () => {
    try {
      const doc = new jsPDF()
      doc.setFontSize(18)
      doc.text(title || filename, 14, 20)
      doc.setFontSize(10)
      doc.text(`Généré le ${new Date().toLocaleString('fr-FR')}`, 14, 28)

      if (data.length > 0) {
        const columns = Object.keys(data[0])
        const rows = data.map(item => columns.map(col => item[col] || ''))

        autoTable(doc, {
          head: [columns],
          body: rows,
          startY: 35,
          theme: 'striped',
          styles: { fontSize: 8 },
          headStyles: { fillColor: [0, 168, 125] },
        })
      }

      doc.save(`${filename}.pdf`)
      toast.success(`Export PDF réussi : ${filename}.pdf`)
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
    } catch (error) {
      toast.error('Erreur lors de l\'export JSON')
    }
  }

  return (
    <div className="relative">
      <style jsx>{`
        @keyframes pulse {
          0% {
            transform: scale(0.95);
            box-shadow: 0 0 0 0 rgba(91, 91, 240, 0.7);
          }
          70% {
            transform: scale(1);
            box-shadow: 0 0 0 16px rgba(91, 91, 240, 0);
          }
          100% {
            transform: scale(0.95);
            box-shadow: 0 0 0 0 rgba(91, 91, 240, 0);
          }
        }

        @keyframes installing {
          from {
            height: 0;
          }
          to {
            height: 100%;
          }
        }

        @keyframes rotate {
          0% {
            transform: rotate(-90deg) translate(20px) rotate(0);
            opacity: 1;
          }
          99% {
            transform: rotate(270deg) translate(20px) rotate(270deg);
            opacity: 1;
          }
          100% {
            opacity: 0;
          }
        }

        @keyframes installed {
          100% {
            width: 150px;
            border-color: rgb(35, 174, 35);
          }
        }

        @keyframes circleDelete {
          100% {
            opacity: 0;
            visibility: hidden;
          }
        }

        @keyframes showComplete {
          100% {
            opacity: 1;
            visibility: visible;
            right: 45px;
          }
        }
      `}</style>

      <button
        onClick={() => !isDownloading && setShowMenu(!showMenu)}
        className={`
          relative flex items-center gap-2 border-2 rounded-full transition-all duration-400 cursor-pointer
          ${isDownloading ? 'w-14' : 'w-36'}
          ${isComplete ? 'border-green-500' : 'border-blue-500'}
          ${isDownloading ? 'animate-[installed_0.4s_ease_3.5s_forwards]' : ''}
        `}
        style={{
          padding: '5px',
          backgroundColor: 'transparent',
        }}
      >
        {/* Circle */}
        <div
          className={`
            h-11 w-11 rounded-full flex items-center justify-center relative overflow-hidden transition-all duration-400
            ${isDownloading ? 'rotate-180' : ''}
            ${isComplete ? 'opacity-0' : ''}
          `}
          style={{
            backgroundColor: isComplete ? 'rgb(35, 174, 35)' : 'rgb(91, 91, 240)',
            animation: isDownloading ? 'pulse 1s forwards, circleDelete 0.2s ease 3.5s forwards' : ''
          }}
        >
          {/* Progress bar */}
          {isDownloading && (
            <div
              className="absolute left-0 top-0 w-full"
              style={{
                backgroundColor: '#3333a8',
                animation: 'installing 3s ease-in-out forwards'
              }}
            />
          )}

          {/* Icon */}
          <Download
            className={`w-5 h-5 text-white absolute transition-all duration-400 ${isDownloading ? 'opacity-0' : ''}`}
          />

          {/* Square when downloading */}
          <div
            className={`w-4 h-4 rounded-sm bg-white absolute transition-all duration-400 ${isDownloading ? 'opacity-100' : 'opacity-0'}`}
          />
        </div>

        {/* Text */}
        <span
          className={`text-sm text-white absolute right-4 bottom-3.5 transition-all duration-400 ${isDownloading || isComplete ? 'opacity-0' : ''}`}
        >
          Exporter
        </span>

        {/* Complete text */}
        <span
          className={`text-sm text-white absolute right-14 bottom-3.5 transition-all duration-400 ${isComplete ? 'opacity-100' : 'opacity-0'}`}
          style={{
            animation: isComplete ? 'showComplete 0.4s ease 3.5s forwards' : ''
          }}
        >
          Téléchargé!
        </span>

        {/* Rotating dot */}
        {isDownloading && (
          <div
            className="absolute w-2 h-2 bg-white rounded-full"
            style={{
              animation: 'rotate 3s ease-in-out 0.4s forwards'
            }}
          />
        )}
      </button>

      {/* Dropdown Menu */}
      {showMenu && !isDownloading && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setShowMenu(false)}
          />
          <div className="absolute right-0 mt-2 w-48 bg-surface border border-border rounded-lg shadow-xl z-50">
            <div className="py-1">
              <button
                onClick={() => handleExport(exportToExcel)}
                className="w-full text-left px-4 py-2 text-sm text-zinc-300 hover:bg-surfaceHighlight hover:text-white transition-colors flex items-center gap-2"
              >
                <span className="text-base">📊</span> Excel (.xlsx)
              </button>
              <button
                onClick={() => handleExport(exportToCSV)}
                className="w-full text-left px-4 py-2 text-sm text-zinc-300 hover:bg-surfaceHighlight hover:text-white transition-colors flex items-center gap-2"
              >
                <span className="text-base">📄</span> CSV
              </button>
              <button
                onClick={() => handleExport(exportToPDF)}
                className="w-full text-left px-4 py-2 text-sm text-zinc-300 hover:bg-surfaceHighlight hover:text-white transition-colors flex items-center gap-2"
              >
                <span className="text-base">📕</span> PDF
              </button>
              <button
                onClick={() => handleExport(exportToJSON)}
                className="w-full text-left px-4 py-2 text-sm text-zinc-300 hover:bg-surfaceHighlight hover:text-white transition-colors flex items-center gap-2"
              >
                <span className="text-base">🔗</span> JSON
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
