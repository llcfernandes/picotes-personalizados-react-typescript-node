import React, { useState } from 'react'
import { Edit, Trash2, MessageCircle, Calendar, ChevronDown, ChevronUp } from 'lucide-react'
import { Order, OrderStatus } from '../../types'
import { StatusBadge } from '../ui/StatusBadge'
import { WhatsAppButton } from '../ui/WhatsAppButton'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import api from '../../utils/api'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface Props { order: Order; onEdit: (order: Order) => void; onRefresh: () => void }

const STATUS_LIST: { value: OrderStatus; label: string }[] = [
  { value: 'pending', label: 'Pendente' },
  { value: 'production', label: 'Em Produção' },
  { value: 'finished', label: 'Finalizado' },
  { value: 'delivered', label: 'Entregue' },
  { value: 'cancelled', label: 'Cancelado' },
]

export const OrderCard = ({ order, onEdit, onRefresh }: Props) => {
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)

  const handleDelete = async () => {
    try {
      await api.delete(`/orders/${order.id}`)
      toast.success('Pedido excluído')
      onRefresh()
    } catch { toast.error('Erro ao excluir') }
    setDeleteOpen(false)
  }

  const handleStatusChange = async (newStatus: OrderStatus) => {
    setUpdatingStatus(true)
    try {
      await api.put(`/orders/${order.id}`, { status: newStatus })
      toast.success('Status atualizado!')
      onRefresh()
    } catch { toast.error('Erro ao atualizar status') }
    setUpdatingStatus(false)
  }

  const formattedDate = format(new Date(order.created_at), "dd/MM/yyyy", { locale: ptBR })
  const deliveryDate = order.delivery_date ? format(new Date(order.delivery_date + 'T00:00:00'), "dd/MM/yyyy", { locale: ptBR }) : null

  return (
    <>
      <div className="card p-4 hover:shadow-card-hover transition-all duration-200 animate-fade-in">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono font-semibold text-rose-500">#{order.order_number}</span>
              <StatusBadge status={order.status} size="sm" />
            </div>
            <p className="font-medium text-gray-900 dark:text-rose-50 text-sm truncate">{order.product}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">{order.client_name}</p>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <WhatsAppButton order={order} variant="icon" />
            <button onClick={() => onEdit(order)} className="p-2 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-900/20 text-gray-500 transition-colors" title="Editar">
              <Edit size={15} />
            </button>
            <button onClick={() => setDeleteOpen(true)} className="p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-500 hover:text-red-500 transition-colors" title="Excluir">
              <Trash2 size={15} />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs text-gray-400 mb-3">
          <span className="flex items-center gap-1"><Calendar size={12} />{formattedDate}</span>
          {deliveryDate && <span className="flex items-center gap-1 text-rose-400">🗓 {deliveryDate}</span>}
          {order.price && <span className="font-semibold text-emerald-600 dark:text-emerald-400">R$ {order.price.toFixed(2)}</span>}
        </div>

        {/* Seletor de status inline */}
        <div className="flex flex-wrap gap-1.5">
          {STATUS_LIST.map(s => (
            <button key={s.value}
              onClick={() => s.value !== order.status && handleStatusChange(s.value)}
              disabled={updatingStatus}
              className={`px-2 py-1 rounded-lg text-[10px] font-semibold transition-all ${
                s.value === order.status
                  ? 'bg-rose-500 text-white shadow-glow-rose'
                  : 'bg-rose-50 dark:bg-rose-900/20 text-gray-500 hover:bg-rose-100 dark:hover:bg-rose-900/30'
              }`}>
              {s.label}
            </button>
          ))}
        </div>

        {/* Observações colapsáveis */}
        {order.observations && (
          <div className="mt-3">
            <button onClick={() => setExpanded(!expanded)} className="flex items-center gap-1 text-xs text-gray-400 hover:text-rose-400 transition-colors">
              {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
              Observações
            </button>
            {expanded && (
              <p className="mt-1.5 text-xs text-gray-600 dark:text-gray-400 bg-rose-50 dark:bg-rose-900/20 rounded-lg px-3 py-2 animate-fade-in">
                {order.observations}
              </p>
            )}
          </div>
        )}
      </div>

      <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDelete}
        title="Excluir pedido?" message={`Isso irá remover permanentemente o pedido #${order.order_number}.`}
        confirmLabel="Excluir" danger />
    </>
  )
}
