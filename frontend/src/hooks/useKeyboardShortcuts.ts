'use client'

import { useEffect, useRef } from 'react'

interface KeyboardShortcut {
  key: string
  ctrlKey?: boolean
  shiftKey?: boolean
  altKey?: boolean
  action: () => void
  description: string
}

export function useKeyboardShortcuts(shortcuts: KeyboardShortcut[]) {
  const lastKeyRef = useRef<string | null>(null)
  const lastKeyTimeRef = useRef<number>(0)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in an input/textarea
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return
      }

      const now = Date.now()
      const timeSinceLastKey = now - lastKeyTimeRef.current

      // Check for sequential shortcuts (like 'g' then 'd')
      if (timeSinceLastKey < 1000 && lastKeyRef.current) {
        const sequentialKey = `${lastKeyRef.current}+${e.key.toLowerCase()}`
        const shortcut = shortcuts.find(
          (s) => s.key === sequentialKey && !s.ctrlKey && !s.shiftKey && !s.altKey
        )

        if (shortcut) {
          e.preventDefault()
          shortcut.action()
          lastKeyRef.current = null
          return
        }
      }

      // Check for single key or modifier shortcuts
      const shortcut = shortcuts.find((s) => {
        if (s.key.includes('+')) return false // Skip sequential shortcuts

        return (
          s.key.toLowerCase() === e.key.toLowerCase() &&
          (s.ctrlKey === undefined || s.ctrlKey === (e.ctrlKey || e.metaKey)) &&
          (s.shiftKey === undefined || s.shiftKey === e.shiftKey) &&
          (s.altKey === undefined || s.altKey === e.altKey)
        )
      })

      if (shortcut) {
        e.preventDefault()
        shortcut.action()
        lastKeyRef.current = null
      } else {
        // Store key for potential sequential shortcut
        lastKeyRef.current = e.key.toLowerCase()
        lastKeyTimeRef.current = now
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [shortcuts])
}

// Hook for displaying keyboard shortcuts help
export function useKeyboardShortcutsHelp() {
  const commonShortcuts = [
    { key: 'Ctrl+K', description: 'Recherche globale' },
    { key: 'Ctrl+P', description: 'Mode présentation' },
    { key: 'Ctrl+E', description: 'Exporter les données' },
    { key: 'G puis D', description: 'Aller au Dashboard' },
    { key: 'G puis A', description: 'Aller aux Activités' },
    { key: 'G puis V', description: 'Aller aux Visites' },
    { key: 'G puis P', description: 'Aller à la Presse' },
    { key: 'G puis N', description: 'Aller à la Newsletter' },
    { key: 'G puis L', description: 'Aller aux Limites' },
    { key: 'G puis O', description: 'Aller à Ora' },
    { key: '?', description: 'Afficher cette aide' },
  ]

  return commonShortcuts
}
