import React, { useState, useEffect } from 'react'
import { Search, Phone, Mail, Package, User } from 'lucide-react'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { Modal } from '../../components/ui/Modal'
import { StatusBadge } from '../../components/ui/StatusBadge'
import api from '../../utils/api'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { openWhatsApp } from '../../utils/whatsapp'

interface Client { id: number; name: string; email: string; phone?: string; role: string; created_at: string; orders?: any[] }

export const AdminClients = () => {
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Client | null>(null)

  useEffect(() => {
    api.get('/users').then(r => setClients(r.data.filter((u: any) => u.role === 'client')))
      .catch(() => toast.error('Erro ao carregar clientes'))
      .finally(() => setLoading(false))
  }, [])

  const handleViewClient = async (client: Client) => {
    try {
      const { data } = await api.get(`/users/${client.id}`)
      setSelected(data)
    } catch { toast.error('Erro ao carregar cliente') }
  }

  const filtered = clients.filter(c => {
    if (!search) return true
    const q = search.toLowerCase()
    return c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.phone?.includes(q)
  })

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold text-gray-900 dark:text-rose-50">Clientes</h1>
        <span className="text-sm text-gray-400">{clients.length} clientes</span>
      </div>

      <div className="relative mb-6">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input type="text" value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Buscar cliente..." className="input pl-9" />
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="Nenhum cliente encontrado" icon={<User size={28} />} />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-400 bg-rose-50/50 dark:bg-rose-900/10">
                  <th className="px-4 py-3 font-medium">Nome</th>
                  <th className="px-4 py-3 font-medium hidden sm:table-cell">Email</th>
                  <th className="px-4 py-3 font-medium hidden md:table-cell">Telefone</th>
                  <th className="px-4 py-3 font-medium hidden sm:table-cell">Cadastro</th>
                  <th className="px-4 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rose-50 dark:divide-rose-900/10">
                {filtered.map(c => (
                  <tr key={c.id} className="hover:bg-rose-50/50 dark:hover:bg-rose-900/10 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-rose-50">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center text-rose-500 font-semibold text-xs flex-shrink-0">
                          {c.name[0].toUpperCase()}
                        </div>
                        {c.name}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400 hidden sm:table-cell">{c.email}</td>
                    <td className="px-4 py-3 text-gray-500 hidden md:table-cell">{c.phone || '—'}</td>
                    <td className="px-4 py-3 text-gray-400 hidden sm:table-cell text-xs">
                      {format(new Date(c.created_at), "dd/MM/yyyy", { locale: ptBR })}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        {c.phone && (
                          <button onClick={() => openWhatsApp()} title="WhatsApp"
                            className="p-1.5 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/20 text-emerald-500 transition-colors">
                            <Phone size={14} />
                          </button>
                        )}
                        <button onClick={() => handleViewClient(c)}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium btn-secondary">
                          Ver pedidos
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal de detalhes do cliente */}
      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title={selected?.name || ''} size="lg">
        {selected && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                <Mail size={14} className="text-rose-400" />{selected.email}
              </div>
              {selected.phone && (
                <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                  <Phone size={14} className="text-emerald-400" />{selected.phone}
                </div>
              )}
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 dark:text-rose-50 text-sm mb-3 flex items-center gap-2">
                <Package size={14} className="text-rose-400" />Histórico de Pedidos ({selected.orders?.length || 0})
              </h3>
              {!selected.orders?.length ? (
                <p className="text-sm text-gray-400">Nenhum pedido.</p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto custom-scroll">
                  {selected.orders.map((o: any) => (
                    <div key={o.id} className="flex items-center justify-between py-2 px-3 rounded-xl bg-rose-50 dark:bg-rose-900/20 text-sm">
                      <div>
                        <span className="font-mono text-xs text-rose-500 mr-2">#{o.order_number}</span>
                        <span className="text-gray-700 dark:text-gray-300">{o.product}</span>
                      </div>
                      <StatusBadge status={o.status} size="sm" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
