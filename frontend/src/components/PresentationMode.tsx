'use client'

import { X, ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react'
import { createContext, useContext, useState, ReactNode } from 'react'

interface PresentationContextType {
  isPresenting: boolean
  startPresentation: () => void
  stopPresentation: () => void
}

const PresentationContext = createContext<PresentationContextType>({
  isPresenting: false,
  startPresentation: () => {},
  stopPresentation: () => {},
})

export function PresentationProvider({ children }: { children: ReactNode }) {
  const [isPresenting, setIsPresenting] = useState(false)

  const startPresentation = () => {
    setIsPresenting(true)
    document.documentElement.requestFullscreen?.()
  }

  const stopPresentation = () => {
    setIsPresenting(false)
    if (document.fullscreenElement) {
      document.exitFullscreen()
    }
  }

  return (
    <PresentationContext.Provider value={{ isPresenting, startPresentation, stopPresentation }}>
      {children}
    </PresentationContext.Provider>
  )
}

export function usePresentation() {
  return useContext(PresentationContext)
}

export function PresentationButton() {
  const { startPresentation } = usePresentation()

  return (
    <button
      onClick={startPresentation}
      className="flex items-center gap-2 px-3 py-1.5 bg-surfaceHighlight border border-border text-zinc-300 hover:text-white rounded-lg text-sm transition-colors"
      title="Mode Présentation (Plein écran)"
    >
      <Maximize2 className="w-4 h-4" />
      Présentation
    </button>
  )
}

export function PresentationControls() {
  const { isPresenting, stopPresentation } = usePresentation()

  if (!isPresenting) return null

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-2 bg-black/90 backdrop-blur-sm border border-border rounded-full px-4 py-2">
      <button
        onClick={stopPresentation}
        className="flex items-center gap-2 px-3 py-1 text-white hover:text-red-400 transition-colors text-sm"
      >
        <X className="w-4 h-4" />
        Quitter
      </button>

      <div className="h-4 w-px bg-border" />

      <div className="flex items-center gap-1">
        <button className="p-1 text-zinc-400 hover:text-white transition-colors">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-xs text-zinc-500 px-2">Navigation ← →</span>
        <button className="p-1 text-zinc-400 hover:text-white transition-colors">
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
