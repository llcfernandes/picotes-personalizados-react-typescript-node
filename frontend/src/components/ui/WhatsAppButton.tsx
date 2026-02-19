import React from 'react'
import { MessageCircle } from 'lucide-react'
import { Order } from '../../types'
import { openWhatsApp, buildOrderMessage } from '../../utils/whatsapp'
import { useAuth } from '../../contexts/AuthContext'

interface Props { order: Order; variant?: 'full' | 'icon' }

export const WhatsAppButton = ({ order, variant = 'full' }: Props) => {
  const { user } = useAuth()

  const handleClick = () => {
    const message = buildOrderMessage(order, user?.name || 'Cliente')
    openWhatsApp(message)
  }

  if (variant === 'icon') {
    return (
      <button onClick={handleClick} title="Falar no WhatsApp"
        className="p-2 rounded-xl bg-emerald-100 hover:bg-emerald-200 dark:bg-emerald-900/20 dark:hover:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 transition-colors">
        <MessageCircle size={16} />
      </button>
    )
  }

  return (
    <button onClick={handleClick}
      className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-medium transition-all active:scale-95 shadow-sm">
      <MessageCircle size={16} />
      WhatsApp
    </button>
  )
}
