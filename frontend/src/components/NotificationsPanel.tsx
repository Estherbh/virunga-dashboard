'use client'

import { useState, useEffect } from 'react'
import { Bell, X, Check, AlertCircle, Info, CheckCircle, AlertTriangle } from 'lucide-react'

interface Notification {
  id: number
  type: 'alert' | 'info' | 'success' | 'warning'
  title: string
  message: string
  read: boolean
  user_role: string
  created_at: string
  action_url?: string
  action_label?: string
}

interface NotificationsPanelProps {
  userRole?: string
  onClose?: () => void
}

export default function NotificationsPanel({ userRole = 'viewer', onClose }: NotificationsPanelProps) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchNotifications()
    fetchUnreadCount()
    // Poll toutes les 30 secondes
    const interval = setInterval(() => {
      fetchNotifications()
      fetchUnreadCount()
    }, 30000)
    return () => clearInterval(interval)
  }, [userRole])

  const fetchNotifications = async () => {
    try {
      const response = await fetch(`/api/v1/notifications/?user_role=${userRole}&unread_only=false`)
      if (response.ok) {
        const data = await response.json()
        setNotifications(data)
      }
    } catch (error) {
      console.error('Erreur fetch notifications:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchUnreadCount = async () => {
    try {
      const response = await fetch(`/api/v1/notifications/unread-count?user_role=${userRole}`)
      if (response.ok) {
        const data = await response.json()
        setUnreadCount(data.count)
      }
    } catch (error) {
      console.error('Erreur fetch unread count:', error)
    }
  }

  const markAsRead = async (id: number) => {
    try {
      await fetch(`/api/v1/notifications/${id}/read`, { method: 'POST' })
      fetchNotifications()
      fetchUnreadCount()
    } catch (error) {
      console.error('Erreur mark as read:', error)
    }
  }

  const markAllAsRead = async () => {
    try {
      await fetch(`/api/v1/notifications/mark-all-read?user_role=${userRole}`, { method: 'POST' })
      fetchNotifications()
      fetchUnreadCount()
    } catch (error) {
      console.error('Erreur mark all as read:', error)
    }
  }

  const getIcon = (type: string) => {
    switch (type) {
      case 'alert':
        return <AlertCircle className="w-5 h-5 text-red-500" />
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />
      case 'success':
        return <CheckCircle className="w-5 h-5 text-emerald-500" />
      default:
        return <Info className="w-5 h-5 text-blue-500" />
    }
  }

  const getBgColor = (type: string) => {
    switch (type) {
      case 'alert':
        return 'bg-red-500/10 border-red-500/20'
      case 'warning':
        return 'bg-yellow-500/10 border-yellow-500/20'
      case 'success':
        return 'bg-emerald-500/10 border-emerald-500/20'
      default:
        return 'bg-blue-500/10 border-blue-500/20'
    }
  }

  return (
    <div className="absolute top-12 right-4 w-96 bg-surface border border-border rounded-lg shadow-2xl z-50 max-h-[600px] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-white" />
          <h3 className="text-sm font-semibold text-white">Notifications</h3>
          {unreadCount > 0 && (
            <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
              {unreadCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="text-xs text-zinc-400 hover:text-white transition-colors"
              title="Tout marquer comme lu"
            >
              <Check className="w-4 h-4" />
            </button>
          )}
          {onClose && (
            <button
              onClick={onClose}
              className="text-zinc-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-2">
        {loading ? (
          <div className="text-center text-zinc-400 py-8">Chargement...</div>
        ) : notifications.length === 0 ? (
          <div className="text-center text-zinc-400 py-8">
            <Bell className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>Aucune notification</p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map(notif => (
              <div
                key={notif.id}
                className={`p-3 rounded-lg border ${getBgColor(notif.type)} ${
                  !notif.read ? 'opacity-100' : 'opacity-60'
                } transition-all hover:opacity-100`}
              >
                <div className="flex items-start gap-3">
                  {getIcon(notif.type)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <h4 className="text-sm font-medium text-white mb-1">{notif.title}</h4>
                        <p className="text-xs text-zinc-400 leading-relaxed">{notif.message}</p>
                        <div className="text-xs text-zinc-500 mt-2">
                          {new Date(notif.created_at).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </div>
                      {!notif.read && (
                        <button
                          onClick={() => markAsRead(notif.id)}
                          className="text-zinc-500 hover:text-white transition-colors flex-shrink-0"
                          title="Marquer comme lu"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    {notif.action_url && notif.action_label && (
                      <a
                        href={notif.action_url}
                        className="mt-2 inline-block text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
                      >
                        {notif.action_label} →
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
