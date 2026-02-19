import React, { useState, useEffect, useCallback } from 'react'
import { Package, MessageCircle, X } from 'lucide-react'
import { Order } from '../../types'
import { useAuth } from '../../contexts/AuthContext'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { WhatsAppButton } from '../../components/ui/WhatsAppButton'
import { EmptyState } from '../../components/ui/EmptyState'
import { SkeletonCard } from '../../components/ui/SkeletonCard'
import { Modal } from '../../components/ui/Modal'
import api from '../../utils/api'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { openWhatsApp, buildCancelMessage } from '../../utils/whatsapp'

export const MyOrders = () => {
  const { user } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [cancelOrder, setCancelOrder] = useState<Order | null>(null)
  const [cancelStep, setCancelStep] = useState<'confirm' | 'whatsapp' | 'done'>('confirm')

  const fetchOrders = useCallback(async () => {
    try {
      const { data } = await api.get('/orders')
      setOrders(data)
    } catch { toast.error('Erro ao carregar pedidos') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchOrders() }, [fetchOrders])

  const handleCancelStart = (order: Order) => { setCancelOrder(order); setCancelStep('confirm') }

  const handleWhatsAppCancel = () => {
    if (!cancelOrder) return
    openWhatsApp(buildCancelMessage(cancelOrder, user?.name || 'Cliente'))
    setCancelStep('whatsapp')
  }

  const handleConfirmCancel = async () => {
    if (!cancelOrder) return
    try {
      await api.post(`/orders/${cancelOrder.id}/cancel`)
      toast.success('Pedido cancelado.')
      setCancelOrder(null)
      fetchOrders()
    } catch { toast.error('Erro ao cancelar pedido') }
  }

  if (loading) return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="skeleton h-8 w-48 rounded-lg mb-6" />
      <div className="space-y-4">{[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}</div>
    </div>
  )

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900 dark:text-rose-50">Meus Pedidos</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Olá, {user?.name.split(' ')[0]}! 🎀</p>
        </div>
        <button onClick={() => openWhatsApp()} className="btn-secondary flex items-center gap-2 text-sm">
          <MessageCircle size={16} />Novo pedido
        </button>
      </div>

      {orders.length === 0 ? (
        <EmptyState title="Nenhum pedido ainda" description="Faça seu primeiro pedido pelo WhatsApp!"
          icon={<Package size={28} />}
          action={<button onClick={() => openWhatsApp()} className="btn-primary flex items-center gap-2 mx-auto"><MessageCircle size={16} />Falar no WhatsApp</button>}
        />
      ) : (
        <div className="space-y-4">
          {orders.map(order => {
            const date = format(new Date(order.created_at), "dd 'de' MMMM, yyyy", { locale: ptBR })
            const delivery = order.delivery_date ? format(new Date(order.delivery_date + 'T00:00:00'), "dd/MM/yyyy", { locale: ptBR }) : null

            return (
              <div key={order.id} className="card p-5 hover:shadow-card-hover transition-all duration-200 animate-fade-in">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono font-semibold text-rose-500">#{order.order_number}</span>
                      <StatusBadge status={order.status} />
                    </div>
                    <p className="font-medium text-gray-900 dark:text-rose-50">{order.product}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{date}{delivery ? ` · Entrega: ${delivery}` : ''}</p>
                  </div>
                  {order.price && <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 flex-shrink-0">R$ {order.price.toFixed(2)}</span>}
                </div>

                {order.observations && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 bg-rose-50 dark:bg-rose-900/20 rounded-xl px-3 py-2 mb-3">
                    📝 {order.observations}
                  </p>
                )}

                <div className="flex items-center gap-2 flex-wrap">
                  <WhatsAppButton order={order} />
                  {!['cancelled', 'delivered'].includes(order.status) && (
                    <button onClick={() => handleCancelStart(order)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                      <X size={14} />Cancelar
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal de cancelamento — fluxo obrigatório via WhatsApp */}
      <Modal isOpen={!!cancelOrder} onClose={() => setCancelOrder(null)} title="Cancelar Pedido" size="sm">
        {cancelStep === 'confirm' && (
          <div className="text-center space-y-4">
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Para cancelar o pedido <strong className="text-rose-500">#{cancelOrder?.order_number}</strong>,
              você precisa avisar no WhatsApp primeiro.
            </p>
            <div className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl text-sm text-amber-700 dark:text-amber-400">
              ⚠️ Avise a Roberta antes de confirmar o cancelamento!
            </div>
            <button onClick={handleWhatsAppCancel} className="flex items-center gap-2 mx-auto bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-medium transition-all active:scale-95">
              <MessageCircle size={16} />Avisar no WhatsApp
            </button>
          </div>
        )}

        {cancelStep === 'whatsapp' && (
          <div className="text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/20 flex items-center justify-center mx-auto">
              <MessageCircle size={22} className="text-emerald-500" />
            </div>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Já avisou a Roberta pelo WhatsApp sobre o cancelamento?
            </p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setCancelOrder(null)} className="btn-secondary text-sm">Ainda não</button>
              <button onClick={handleConfirmCancel} className="bg-red-500 hover:bg-red-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-all active:scale-95">
                Sim, cancelar pedido
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
