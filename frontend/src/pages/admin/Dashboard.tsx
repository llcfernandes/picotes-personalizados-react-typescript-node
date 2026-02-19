import React, { useState, useEffect } from 'react'
import { Package, Users, TrendingUp, Clock, Plus } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { DashboardStats, OrderStatus, STATUS_LABELS } from '../../types'
import { StatsCard } from '../../components/admin/StatsCard'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import api from '../../utils/api'
import toast from 'react-hot-toast'

const STATUS_CHART_COLORS: Record<string, string> = {
  pending: '#f59e0b',
  production: '#3b82f6',
  finished: '#10b981',
  delivered: '#8b5cf6',
  cancelled: '#ef4444',
}

export const Dashboard = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/orders/stats').then(r => setStats(r.data)).catch(() => toast.error('Erro ao carregar stats')).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
  if (!stats) return null

  const pending = stats.byStatus.find(s => s.status === 'pending')?.count || 0
  const production = stats.byStatus.find(s => s.status === 'production')?.count || 0

  const monthData = [...stats.byMonth].reverse().map(m => ({
    name: m.month.substring(5),
    pedidos: m.count,
  }))

  const pieData = stats.byStatus.map(s => ({
    name: STATUS_LABELS[s.status as OrderStatus],
    value: s.count,
    color: STATUS_CHART_COLORS[s.status] || '#f43f5e',
  }))

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-900 dark:text-rose-50">Dashboard</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Bem-vinda, Roberta! 🎀</p>
        </div>
        <a href="/admin/pedidos" className="btn-primary flex items-center gap-2 text-sm">
          <Plus size={16} />Novo Pedido
        </a>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total de Pedidos" value={stats.total} icon={<Package size={20} />} color="bg-rose-500" />
        <StatsCard title="Pendentes" value={pending} icon={<Clock size={20} />} color="bg-amber-500" />
        <StatsCard title="Em Produção" value={production} icon={<TrendingUp size={20} />} color="bg-blue-500" />
        <StatsCard title="Clientes" value={stats.recentClients.length} icon={<Users size={20} />} color="bg-purple-500" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pedidos por mês */}
        <div className="lg:col-span-2 card p-6">
          <h2 className="font-display font-semibold text-gray-900 dark:text-rose-50 mb-4">Pedidos por Mês</h2>
          {monthData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#fecdd3" opacity={0.3} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#9ca3af' }} />
                <YAxis tick={{ fontSize: 12, fill: '#9ca3af' }} allowDecimals={false} />
                <Tooltip contentStyle={{ background: '#fff', border: '1px solid #fecdd3', borderRadius: '12px', fontSize: 12 }} />
                <Bar dataKey="pedidos" fill="#f43f5e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="h-52 flex items-center justify-center text-gray-400 text-sm">Sem dados suficientes</div>}
        </div>

        {/* Status Pie */}
        <div className="card p-6">
          <h2 className="font-display font-semibold text-gray-900 dark:text-rose-50 mb-4">Por Status</h2>
          {pieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={3} dataKey="value">
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: 11, borderRadius: '8px' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {pieData.map(d => (
                  <div key={d.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                      <span className="text-gray-600 dark:text-gray-400">{d.name}</span>
                    </div>
                    <span className="font-semibold text-gray-800 dark:text-gray-200">{d.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : <div className="h-40 flex items-center justify-center text-gray-400 text-sm">Sem dados</div>}
        </div>
      </div>

      {/* Recent Clients */}
      {stats.recentClients.length > 0 && (
        <div className="card p-6">
          <h2 className="font-display font-semibold text-gray-900 dark:text-rose-50 mb-4">Clientes Frequentes</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-400 border-b border-rose-100 dark:border-rose-900/20">
                  <th className="pb-3 font-medium">Nome</th>
                  <th className="pb-3 font-medium">Email</th>
                  <th className="pb-3 font-medium">Pedidos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rose-50 dark:divide-rose-900/10">
                {stats.recentClients.slice(0, 8).map(c => (
                  <tr key={c.id} className="hover:bg-rose-50/50 dark:hover:bg-rose-900/10 transition-colors">
                    <td className="py-3 font-medium text-gray-900 dark:text-rose-50">{c.name}</td>
                    <td className="py-3 text-gray-500 dark:text-gray-400">{c.email}</td>
                    <td className="py-3">
                      <span className="badge bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400">{c.total_orders}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
