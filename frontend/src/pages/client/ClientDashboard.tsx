import React, { useState, useEffect } from "react";
import { Plus, Package } from "lucide-react";
import { Order } from "../../types";
import { ordersAPI } from "../../services/api";
import { OrderCard } from "../../components/client/OrderCard";
import { SkeletonCard } from "../../components/ui/Skeleton";
import { useAuth } from "../../contexts/AuthContext";

export const ClientDashboard: React.FC = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [showNewOrder, setShowNewOrder] = useState(false);
  const [newOrder, setNewOrder] = useState({ product: "", observations: "", delivery_date: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchOrders = async () => {
    try {
      const { data } = await ordersAPI.list(statusFilter ? { status: statusFilter } : {});
      setOrders(data.orders);
    } catch {
      // handle
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, [statusFilter]);

  const handleCancel = async (id: number) => {
    await ordersAPI.cancel(id);
    fetchOrders();
  };

  const handleNewOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await ordersAPI.create(newOrder);
      setNewOrder({ product: "", observations: "", delivery_date: "" });
      setShowNewOrder(false);
      fetchOrders();
    } catch (err: any) {
      setError(err.response?.data?.error || "Erro ao criar pedido");
    } finally {
      setSaving(false);
    }
  };

  const statuses = [
    { value: "", label: "Todos" },
    { value: "pending", label: "Pendentes" },
    { value: "production", label: "Em Producao" },
    { value: "finished", label: "Finalizados" },
    { value: "delivered", label: "Entregues" },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-2xl font-bold text-gray-800 dark:text-white">
            Ola, {user?.name.split(" ")[0]}! 🌸
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Seus pedidos personalizados</p>
        </div>
        <button onClick={() => setShowNewOrder(true)} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Novo Pedido
        </button>
      </div>

      {/* New Order Form */}
      {showNewOrder && (
        <div className="card-glass rounded-2xl p-6 mb-6 animate-slide-up">
          <h2 className="font-semibold text-gray-800 dark:text-white mb-4">Fazer novo pedido</h2>
          <form onSubmit={handleNewOrder} className="space-y-4">
            <input value={newOrder.product} onChange={e => setNewOrder(n => ({ ...n, product: e.target.value }))}
              placeholder="Produto desejado (ex: Topo de bolo personalizado)" className="input-field" required />
            <textarea value={newOrder.observations} onChange={e => setNewOrder(n => ({ ...n, observations: e.target.value }))}
              placeholder="Detalhes especiais (opcional)..." className="input-field resize-none" rows={3} />
            <input type="date" value={newOrder.delivery_date} onChange={e => setNewOrder(n => ({ ...n, delivery_date: e.target.value }))}
              className="input-field" />
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <div className="flex gap-3">
              <button type="button" onClick={() => setShowNewOrder(false)} className="btn-secondary flex-1">Cancelar</button>
              <button type="submit" disabled={saving} className="btn-primary flex-1">
                {saving ? "Enviando..." : "Enviar Pedido"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-2 flex-wrap mb-6">
        {statuses.map(s => (
          <button key={s.value} onClick={() => setStatusFilter(s.value)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              statusFilter === s.value
                ? "bg-rose-500 text-white"
                : "bg-rose-50 dark:bg-gray-800 text-rose-600 dark:text-gray-400 hover:bg-rose-100 dark:hover:bg-gray-700"
            }`}>
            {s.label}
          </button>
        ))}
      </div>

      {/* Orders Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 gap-4">
          {[1,2,3,4].map(i => <SkeletonCard key={i} />)}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16">
          <Package className="mx-auto text-rose-200 dark:text-gray-700 mb-4" size={48} />
          <p className="text-gray-500 dark:text-gray-400">Voce ainda nao tem pedidos.</p>
          <button onClick={() => setShowNewOrder(true)} className="btn-primary mt-4">
            Fazer primeiro pedido
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {orders.map(order => (
            <OrderCard key={order.id} order={order} onCancel={handleCancel} />
          ))}
        </div>
      )}
    </div>
  );
};
