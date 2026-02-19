import React, { useState, useEffect } from "react";
import { Package, Users, TrendingUp, Clock } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { adminAPI } from "../../services/api";
import { DashboardData, Order } from "../../types";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";
import { formatDate, formatOrderId } from "../../utils/format";
import { STATUS_LABELS } from "../../utils/whatsapp";

const PIE_COLORS = ["#fda4af", "#93c5fd", "#86efac", "#c4b5fd", "#fca5a5"];

export const AdminDashboard: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.dashboard().then(r => setData(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;
  if (!data) return null;

  const pieData = data.stats.by_status.map(s => ({
    name: STATUS_LABELS[s.status] || s.status,
    value: s.count,
  }));

  const barData = data.orders_by_month.map(m => ({
    mes: m.month.slice(5),
    pedidos: m.count,
  }));

  const statCards = [
    { icon: <Package className="text-rose-400" size={22} />, label: "Total de Pedidos", value: data.stats.total_orders, color: "rose" },
    { icon: <Users className="text-blue-400" size={22} />, label: "Clientes", value: data.stats.total_clients, color: "blue" },
    { icon: <Clock className="text-yellow-400" size={22} />, label: "Pendentes", value: data.stats.by_status.find(s => s.status === "pending")?.count || 0, color: "yellow" },
    { icon: <TrendingUp className="text-green-400" size={22} />, label: "Entregues", value: data.stats.by_status.find(s => s.status === "delivered")?.count || 0, color: "green" },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-gray-800 dark:text-white">
          Dashboard <span className="text-gradient">Admin</span>
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Visao geral do sistema</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {statCards.map((s, i) => (
          <div key={i} className="card-glass rounded-2xl p-5 animate-slide-up" style={{ animationDelay: `${i * 0.1}s` }}>
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-gray-800 flex items-center justify-center">
                {s.icon}
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-800 dark:text-white">{s.value}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        {/* Bar Chart */}
        <div className="card-glass rounded-2xl p-6">
          <h2 className="font-semibold text-gray-800 dark:text-white mb-4">Pedidos por mes</h2>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={barData}>
                <XAxis dataKey="mes" tick={{ fontSize: 12, fill: "#94a3b8" }} />
                <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} />
                <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid #fda4af" }} />
                <Bar dataKey="pedidos" fill="#f43f5e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[200px] flex items-center justify-center text-gray-400">Sem dados ainda</div>
          )}
        </div>

        {/* Pie Chart */}
        <div className="card-glass rounded-2xl p-6">
          <h2 className="font-semibold text-gray-800 dark:text-white mb-4">Pedidos por status</h2>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                  {pieData.map((_, index) => (
                    <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[200px] flex items-center justify-center text-gray-400">Sem dados ainda</div>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="card-glass rounded-2xl p-6">
        <h2 className="font-semibold text-gray-800 dark:text-white mb-4">Ultimos pedidos</h2>
        {data.recent_orders.length === 0 ? (
          <p className="text-gray-400 text-sm">Nenhum pedido ainda</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-xs text-gray-400 border-b border-rose-100 dark:border-gray-800">
                  <th className="pb-3 font-medium">Pedido</th>
                  <th className="pb-3 font-medium">Cliente</th>
                  <th className="pb-3 font-medium">Produto</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Data</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rose-50 dark:divide-gray-800">
                {data.recent_orders.map((order: Order) => (
                  <tr key={order.id} className="hover:bg-rose-50/50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="py-3 font-mono text-xs text-rose-400">{formatOrderId(order.id)}</td>
                    <td className="py-3 text-sm text-gray-700 dark:text-gray-300">{(order as any).client_name || "-"}</td>
                    <td className="py-3 text-sm text-gray-700 dark:text-gray-300 max-w-[150px] truncate">{order.product}</td>
                    <td className="py-3"><StatusBadge status={order.status} /></td>
                    <td className="py-3 text-xs text-gray-400">{formatDate(order.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
