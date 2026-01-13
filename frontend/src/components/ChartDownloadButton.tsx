'use client'

import { Download } from 'lucide-react'
import html2canvas from 'html2canvas'

interface ChartDownloadButtonProps {
  chartId: string
  filename?: string
}

export default function ChartDownloadButton({ chartId, filename = 'graphique' }: ChartDownloadButtonProps) {
  const downloadChart = async () => {
    const element = document.getElementById(chartId)
    if (!element) return

    try {
      const canvas = await html2canvas(element, {
        backgroundColor: '#0A0A0A',
        scale: 2
      })
      
      const link = document.createElement('a')
      link.download = `${filename}-${new Date().toISOString().split('T')[0]}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    } catch (error) {
      console.error('Erreur téléchargement:', error)
    }
  }

  return (
    <button
      onClick={downloadChart}
      className="absolute top-4 right-4 p-2 bg-surface hover:bg-surfaceHighlight rounded-lg transition-colors z-10"
      title="Télécharger le graphique"
    >
      <Download className="w-4 h-4 text-zinc-400 hover:text-white" />
    </button>
  )
}
