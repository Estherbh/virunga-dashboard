'use client'

import { X } from 'lucide-react'
import { useKeyboardShortcutsHelp } from '@/hooks/useKeyboardShortcuts'

interface KeyboardShortcutsHelpProps {
  isOpen: boolean
  onClose: () => void
}

export default function KeyboardShortcutsHelp({ isOpen, onClose }: KeyboardShortcutsHelpProps) {
  const shortcuts = useKeyboardShortcutsHelp()

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[200]"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[201] w-full max-w-lg">
        <div className="bg-surface border border-border rounded-lg shadow-2xl mx-4">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h2 className="text-lg font-medium text-white">Raccourcis Clavier</h2>
            <button
              onClick={onClose}
              className="text-zinc-500 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-4 max-h-[60vh] overflow-y-auto">
            <div className="space-y-2">
              {shortcuts.map((shortcut, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between py-2 hover:bg-surfaceHighlight/30 rounded px-2 transition-colors"
                >
                  <span className="text-sm text-zinc-300">{shortcut.description}</span>
                  <kbd className="px-2 py-1 text-xs font-mono bg-surfaceHighlight border border-border rounded text-zinc-400">
                    {shortcut.key}
                  </kbd>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-border bg-surfaceHighlight/30">
            <p className="text-xs text-zinc-500 text-center">
              Appuyez sur <kbd className="px-1 py-0.5 bg-surface border border-border rounded font-mono">Esc</kbd> ou <kbd className="px-1 py-0.5 bg-surface border border-border rounded font-mono">?</kbd> pour fermer
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
