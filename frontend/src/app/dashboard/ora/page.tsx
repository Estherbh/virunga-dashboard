'use client'

import { useState } from 'react'

const ORA_API_URL = 'https://ora-api-330868703848.europe-west1.run.app'

export default function OraPage() {
  const [messages, setMessages] = useState<{role: string, content: string}[]>([
    { role: 'assistant', content: 'Bonjour ! Je suis Ora, votre assistant intelligent pour le Parc National des Virunga. Comment puis-je vous aider ?' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  const sendMessage = async () => {
    if (!input.trim() || loading) return

    const userMessage = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])
    setLoading(true)

    try {
      const res = await fetch(`${ORA_API_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage })
      })
      
      const data = await res.json()
      setMessages(prev => [...prev, { role: 'assistant', content: data.response || data.message || "Désolé, je n'ai pas pu traiter votre demande." }])
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Erreur de connexion. Veuillez réessayer." }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-[#1F1F1F]">
        <a href="/dashboard" className="text-zinc-500 hover:text-white mb-2 inline-block">← Retour</a>
        <h1 className="text-2xl font-bold">🤖 Ora AI - Assistant Intelligent</h1>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, index) => (
          <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${
              msg.role === 'user' 
                ? 'bg-[#FF8B3D] text-white' 
                : 'bg-[#0A0A0A] border border-[#1F1F1F]'
            }`}>
              {msg.role === 'assistant' && <div className="text-xs text-zinc-500 mb-1">🤖 Ora</div>}
              <p className="whitespace-pre-wrap">{msg.content}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl px-4 py-3">
              <div className="text-xs text-zinc-500 mb-1">🤖 Ora</div>
              <p className="text-zinc-400">En train de réfléchir...</p>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-4 border-t border-[#1F1F1F]">
        <div className="flex gap-4 max-w-4xl mx-auto">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Posez votre question..."
            className="flex-1 bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#FF8B3D]"
          />
          <button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            className="bg-[#FF8B3D] hover:bg-[#FF8B3D]/80 disabled:opacity-50 px-6 py-3 rounded-xl font-semibold transition-colors"
          >
            Envoyer
          </button>
        </div>
      </div>
    </div>
  )
}