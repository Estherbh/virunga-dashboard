'use client'

import { useState } from 'react'
import { MessageSquare, X, Send } from 'lucide-react'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

interface OraFloatingChatProps {
  oraApiUrl?: string
}

export default function OraFloatingChat({ oraApiUrl = 'https://ora-ai-assistant-330868703848.europe-west1.run.app' }: OraFloatingChatProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [showWelcome, setShowWelcome] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSend = async () => {
    if (!input.trim()) return

    const userMessage = input
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])
    setLoading(true)

    try {
      const response = await fetch(`${oraApiUrl}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage })
      })

      if (response.ok) {
        const data = await response.json()
        setMessages(prev => [...prev, { role: 'assistant', content: data.response }])
      } else {
        // Fallback response
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: 'Je suis Ora, votre assistant IA pour le Parc National des Virunga. Comment puis-je vous aider aujourd\'hui?'
        }])
      }
    } catch (error) {
      // Fallback en cas d'erreur
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Désolé, je rencontre des difficultés de connexion. Je suis Ora, l\'assistant IA du PNVi. Veuillez réessayer dans quelques instants.'
      }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {/* Floating Icon Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <div
          className="relative"
          onMouseEnter={() => !isOpen && setShowWelcome(true)}
          onMouseLeave={() => setShowWelcome(false)}
        >
          {/* Welcome Message Tooltip */}
          {showWelcome && !isOpen && (
            <div className="absolute bottom-full right-0 mb-2 w-64 bg-surface border border-border rounded-lg p-3 shadow-lg animate-in fade-in slide-in-from-bottom-2">
              <div className="text-sm text-textSecondary">
                <p className="font-semibold text-textPrimary mb-1">Bonjour! 👋</p>
                <p>Je suis Ora, votre assistant IA. Posez-moi vos questions sur le Parc National des Virunga!</p>
              </div>
              <div className="absolute bottom-0 right-6 transform translate-y-1/2 rotate-45 w-2 h-2 bg-surface border-r border-b border-border"></div>
            </div>
          )}

          {/* Icon Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="bg-primary hover:bg-primary/90 text-white rounded-full p-4 shadow-lg transition-all duration-200 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
            aria-label="Ouvrir l'assistant IA"
          >
            <MessageSquare className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Chat Panel */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-96 h-[500px] bg-surface border border-border rounded-lg shadow-2xl z-50 flex flex-col animate-in fade-in slide-in-from-bottom-4">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border bg-surfaceHighlight/50">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-textPrimary">Assistant IA - Ora</h3>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-textSecondary hover:text-textPrimary transition-colors"
              aria-label="Fermer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && (
              <div className="text-center text-textSecondary py-8">
                <MessageSquare className="w-12 h-12 mx-auto mb-3 text-primary/50" />
                <p className="font-semibold mb-1">Bienvenue sur Ora!</p>
                <p className="text-sm">Posez-moi vos questions sur le Parc National des Virunga.</p>
              </div>
            )}

            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg p-3 ${
                    msg.role === 'user'
                      ? 'bg-primary text-white'
                      : 'bg-surfaceHighlight text-textPrimary border border-border'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-surfaceHighlight border border-border rounded-lg p-3">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-textSecondary rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-textSecondary rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-textSecondary rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="p-4 border-t border-border">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && !loading && handleSend()}
                placeholder="Posez votre question..."
                className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                disabled={loading}
              />
              <button
                onClick={handleSend}
                disabled={loading || !input.trim()}
                className="bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg p-2 transition-colors"
                aria-label="Envoyer"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
