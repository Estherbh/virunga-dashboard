'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Upload, X, File, Image as ImageIcon } from 'lucide-react'

interface Attachment {
  id: string
  file: File
  url?: string
  name: string
  size: number
  type: string
}

export default function CreateNewsletter() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [attachments, setAttachments] = useState<Attachment[]>([])
  const [formData, setFormData] = useState({
    titre: '',
    sujet: '',
    theme: 'Conservation',
    contenu: ''
  })

  const themes = [
    'Conservation',
    'Communauté',
    'Recherche',
    'Éducation',
    'Tourisme',
    'Énergie',
    'Général'
  ]

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setUploading(true)
    try {
      for (const file of Array.from(files)) {
        // Vérifier le type
        const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'image/gif']
        if (!allowedTypes.includes(file.type)) {
          alert(`Type de fichier non autorisé: ${file.name}. Autorisés: PDF, JPG, PNG, GIF`)
          continue
        }

        // Vérifier la taille (max 10MB)
        if (file.size > 10 * 1024 * 1024) {
          alert(`Fichier trop volumineux: ${file.name}. Maximum: 10MB`)
          continue
        }

        // Upload vers backend
        const formData = new FormData()
        formData.append('file', file)

        const response = await fetch('/api/v1/newsletter/upload-attachment', {
          method: 'POST',
          body: formData
        })

        if (response.ok) {
          const data = await response.json()
          setAttachments(prev => [...prev, {
            id: data.url.split('/').pop()?.split('.')[0] || Date.now().toString(),
            file,
            url: data.url,
            name: data.filename,
            size: data.size,
            type: data.type
          }])
        } else {
          alert(`Erreur upload: ${file.name}`)
        }
      }
    } catch (error) {
      console.error(error)
      alert('Erreur lors de l\'upload des fichiers')
    } finally {
      setUploading(false)
      // Reset input
      e.target.value = ''
    }
  }

  const removeAttachment = (id: string) => {
    setAttachments(prev => prev.filter(a => a.id !== id))
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/newsletter/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          created_by: 'admin@virunga.org' // TODO: Get from auth context
        })
      })

      if (response.ok) {
        const campaign = await response.json()
        alert('Campagne créée avec succès!')
        router.push(`/dashboard?tab=newsletter`)
      } else {
        alert('Erreur lors de la création')
      }
    } catch (error) {
      console.error(error)
      alert('Erreur de connexion')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="text-zinc-400 hover:text-white mb-4 flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Retour
          </button>
          <h1 className="text-3xl font-bold text-white mb-2">Créer une Newsletter</h1>
          <p className="text-zinc-400">Rédigez et envoyez une nouvelle campagne à vos abonnés</p>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="bg-zinc-800/50 border border-zinc-700 rounded-xl p-8 space-y-6">
          {/* Titre */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Titre de la campagne
            </label>
            <input
              type="text"
              value={formData.titre}
              onChange={(e) => setFormData({ ...formData, titre: e.target.value })}
              className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Ex: Newsletter Janvier 2025"
              required
            />
          </div>

          {/* Sujet Email */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Sujet de l'email
            </label>
            <input
              type="text"
              value={formData.sujet}
              onChange={(e) => setFormData({ ...formData, sujet: e.target.value })}
              className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Ex: Les actualités du mois de janvier"
              required
            />
            <p className="text-xs text-zinc-500 mt-1">Ce texte apparaîtra dans la boîte de réception</p>
          </div>

          {/* Thème */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Thème
            </label>
            <select
              value={formData.theme}
              onChange={(e) => setFormData({ ...formData, theme: e.target.value })}
              className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {themes.map(theme => (
                <option key={theme} value={theme}>{theme}</option>
              ))}
            </select>
          </div>

          {/* Upload Fichiers */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Pièces jointes (PDF, Images)
            </label>
            <div className="border-2 border-dashed border-zinc-700 rounded-lg p-6 text-center hover:border-emerald-500 transition-colors">
              <input
                type="file"
                id="file-upload"
                accept=".pdf,.jpg,.jpeg,.png,.gif"
                multiple
                onChange={handleFileUpload}
                className="hidden"
                disabled={uploading}
              />
              <label
                htmlFor="file-upload"
                className={`cursor-pointer flex flex-col items-center gap-2 ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <Upload className="w-8 h-8 text-zinc-500" />
                <div>
                  <span className="text-emerald-500 hover:text-emerald-400">Cliquez pour uploader</span>
                  <span className="text-zinc-500"> ou glissez-déposez</span>
                </div>
                <p className="text-xs text-zinc-500">PDF, JPG, PNG, GIF (max 10MB par fichier)</p>
              </label>
            </div>

            {/* Liste des fichiers uploadés */}
            {attachments.length > 0 && (
              <div className="mt-4 space-y-2">
                {attachments.map(att => (
                  <div
                    key={att.id}
                    className="flex items-center justify-between bg-zinc-900 border border-zinc-700 rounded-lg p-3"
                  >
                    <div className="flex items-center gap-3">
                      {att.type.startsWith('image/') ? (
                        <ImageIcon className="w-5 h-5 text-emerald-500" />
                      ) : (
                        <File className="w-5 h-5 text-blue-500" />
                      )}
                      <div>
                        <div className="text-sm text-white">{att.name}</div>
                        <div className="text-xs text-zinc-500">{formatFileSize(att.size)}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeAttachment(att.id)}
                      className="text-red-400 hover:text-red-300 p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Contenu */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Contenu de la newsletter
            </label>
            <textarea
              value={formData.contenu}
              onChange={(e) => setFormData({ ...formData, contenu: e.target.value })}
              className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 min-h-[400px] font-mono text-sm"
              placeholder="Rédigez votre newsletter ici...&#10;&#10;Vous pouvez utiliser du HTML pour la mise en forme:&#10;<h2>Titre</h2>&#10;<p>Paragraphe...</p>&#10;<a href='...'>Lien</a>"
              required
            />
            <p className="text-xs text-zinc-500 mt-1">Supporte le HTML pour la mise en forme</p>
          </div>

          {/* Prévisualisation */}
          <div className="border-t border-zinc-700 pt-6">
            <h3 className="text-sm font-medium text-white mb-3">Prévisualisation</h3>
            <div className="bg-white rounded-lg p-6 prose prose-sm max-w-none">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">{formData.titre || 'Titre de la newsletter'}</h2>
              <div
                className="text-gray-700"
                dangerouslySetInnerHTML={{
                  __html: formData.contenu || '<p class="text-gray-400 italic">Le contenu apparaîtra ici...</p>'
                }}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4 pt-6 border-t border-zinc-700">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-6 py-3 bg-zinc-700 hover:bg-zinc-600 text-white rounded-lg transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Création en cours...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                  </svg>
                  Créer le brouillon
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
