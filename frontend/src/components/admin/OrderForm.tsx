import React, { useState, useEffect } from 'react'
import { Order, OrderStatus } from '../../types'
import api from '../../utils/api'
import toast from 'react-hot-toast'
import { LoadingSpinner } from '../ui/LoadingSpinner'

interface User { id: number; name: string; email: string }

interface Props {
  order?: Order | null
  onSuccess: () => void
  onCancel: () => void
}

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: 'pending', label: 'Pendente' },
  { value: 'production', label: 'Em Produção' },
  { value: 'finished', label: 'Finalizado' },
  { value: 'delivered', label: 'Entregue' },
  { value: 'cancelled', label: 'Cancelado' },
]

export const OrderForm = ({ order, onSuccess, onCancel }: Props) => {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    user_id: order?.user_id?.toString() || '',
    product: order?.product || '',
    observations: order?.observations || '',
    status: order?.status || 'pending' as OrderStatus,
    delivery_date: order?.delivery_date?.split('T')[0] || '',
    price: order?.price?.toString() || '',
  })

  useEffect(() => {
    api.get('/users').then(r => setUsers(r.data)).catch(() => {})
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.product.trim()) return toast.error('Produto é obrigatório')
    if (!order && !form.user_id) return toast.error('Selecione um cliente')

    setLoading(true)
    try {
      const payload = {
        ...form,
        user_id: form.user_id ? parseInt(form.user_id) : undefined,
        price: form.price ? parseFloat(form.price) : undefined,
        delivery_date: form.delivery_date || undefined,
      }
      if (order) {
        await api.put(`/orders/${order.id}`, payload)
        toast.success('Pedido atualizado!')
      } else {
        await api.post('/orders', payload)
        toast.success('Pedido criado!')
      }
      onSuccess()
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erro ao salvar pedido')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {!order && (
        <div>
          <label className="label">Cliente *</label>
          <select value={form.user_id} onChange={e => setForm(p => ({ ...p, user_id: e.target.value }))}
            className="input" required>
            <option value="">Selecione um cliente</option>
            {users.map(u => <option key={u.id} value={u.id}>{u.name} — {u.email}</option>)}
          </select>
        </div>
      )}

      <div>
        <label className="label">Produto / Descrição *</label>
        <input type="text" value={form.product} onChange={e => setForm(p => ({ ...p, product: e.target.value }))}
          className="input" placeholder="Ex: Topo de Bolo – Aniversário 10 Anos" required />
      </div>

      <div>
        <label className="label">Observações</label>
        <textarea value={form.observations} onChange={e => setForm(p => ({ ...p, observations: e.target.value }))}
          className="input min-h-[80px] resize-none" placeholder="Detalhes, tema, cores, medidas..." rows={3} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Status</label>
          <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value as OrderStatus }))} className="input">
            {STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Data de Entrega</label>
          <input type="date" value={form.delivery_date} onChange={e => setForm(p => ({ ...p, delivery_date: e.target.value }))} className="input" />
        </div>
      </div>

      <div>
        <label className="label">Preço (R$)</label>
        <input type="number" value={form.price} onChange={e => setForm(p => ({ ...p, price: e.target.value }))}
          className="input" placeholder="0,00" min="0" step="0.01" />
        <p className="text-xs text-gray-400 mt-1">💡 Pagamento via Pix combinado pelo WhatsApp</p>
      </div>

      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary flex-1">Cancelar</button>
        <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
          {loading ? <LoadingSpinner size="sm" /> : null}
          {order ? 'Salvar Alterações' : 'Criar Pedido'}
        </button>
      </div>
    </form>
  )
}
