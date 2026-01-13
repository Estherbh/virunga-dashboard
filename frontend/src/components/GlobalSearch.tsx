'use client'

import { useState, useEffect, useRef } from 'react'
import { Search, X, ArrowRight, FileText, Users, Newspaper, Mail, Mountain, Map, CalendarDays } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface SearchResult {
  type: string
  id: string
  title: string
  description: string
  url: string
  metadata?: any
}

interface GlobalSearchProps {
  onClose?: () => void
}

const typeIcons: { [key: string]: any } = {
  activite: FileText,
  visite: Users,
  presse: Newspaper,
  newsletter: Mail,
  terrain: Mountain,
  limite: Map,
  contenu: CalendarDays
}

export default function GlobalSearch({ onClose }: GlobalSearchProps) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    if (query.length > 0) {
      search(query)
    } else {
      setResults([])
      fetchSuggestions()
    }
  }, [query])

  const fetchSuggestions = async () => {
    try {
      const response = await fetch(`/api/v1/search/suggestions?query=${encodeURIComponent(query)}`)
      if (response.ok) {
        const data = await response.json()
        setSuggestions(data.suggestions || [])
      }
    } catch (error) {
      console.error('Erreur fetch suggestions:', error)
    }
  }

  const search = async (searchQuery: string) => {
    setLoading(true)
    try {
      const response = await fetch('/api/v1/search/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery, limit: 10 })
      })
      if (response.ok) {
        const data = await response.json()
        setResults(data)
      }
    } catch (error) {
      console.error('Erreur recherche:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSelect = (result: SearchResult) => {
    router.push(result.url)
    if (onClose) onClose()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex(prev => (prev < results.length - 1 ? prev + 1 : prev))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : -1))
    } else if (e.key === 'Enter' && selectedIndex >= 0 && results[selectedIndex]) {
      handleSelect(results[selectedIndex])
    } else if (e.key === 'Escape') {
      if (onClose) onClose()
    }
  }

  return (
    <div className="absolute top-12 right-0 w-[500px] bg-surface border border-border rounded-lg shadow-2xl z-50">
      {/* Input */}
      <div className="flex items-center gap-2 p-4 border-b border-border">
        <Search className="w-5 h-5 text-zinc-500" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Rechercher dans le dashboard..."
          className="flex-1 bg-transparent text-white placeholder-zinc-500 outline-none"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="text-zinc-500 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        {onClose && (
          <button
            onClick={onClose}
            className="text-zinc-500 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Results */}
      <div className="max-h-[400px] overflow-y-auto">
        {loading ? (
          <div className="text-center text-zinc-400 py-8">Recherche en cours...</div>
        ) : results.length > 0 ? (
          <div className="p-2">
            {results.map((result, index) => {
              const Icon = typeIcons[result.type] || FileText
              return (
                <button
                  key={result.id}
                  onClick={() => handleSelect(result)}
                  className={`w-full p-3 rounded-lg text-left transition-all ${
                    selectedIndex === index
                      ? 'bg-surfaceHighlight border border-border'
                      : 'hover:bg-surfaceHighlight/50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <Icon className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-white mb-1">{result.title}</div>
                      <div className="text-xs text-zinc-400">{result.description}</div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-zinc-500 flex-shrink-0" />
                  </div>
                </button>
              )
            })}
          </div>
        ) : query.length > 0 ? (
          <div className="text-center text-zinc-400 py-8">
            <Search className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>Aucun résultat pour "{query}"</p>
          </div>
        ) : suggestions.length > 0 ? (
          <div className="p-4">
            <div className="text-xs text-zinc-500 mb-2">Suggestions:</div>
            <div className="space-y-1">
              {suggestions.map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => setQuery(suggestion)}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-surfaceHighlight/50 text-sm text-zinc-400 hover:text-white transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
