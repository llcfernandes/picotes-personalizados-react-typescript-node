import React, { useState, useEffect } from "react";
import { Plus, Search, Filter } from "lucide-react";
import { Order } from "../../types";
import { ordersAPI, adminAPI } from "../../services/api";
import { OrderCard } from "../../components/client/OrderCard";
import { OrderModal } from "../../components/admin/OrderModal";
import { SkeletonCard } from "../../components/ui/Skeleton";

export const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [editOrder, setEditOrder] = useState<Order | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [clients, setClients] = useState<{ id: number; name: string }[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const { data } = await ordersAPI.list(statusFilter ? { status: statusFilter } : {});
      setOrders(data.orders);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    adminAPI.users({ role: "client" }).then(r => setClients(r.data.users));
  }, [statusFilter]);

  const handleDelete = async (id: number) => {
    if (!confirm("Excluir este pedido permanentemente?")) return;
    await ordersAPI.delete(id);
    fetchOrders();
  };

  const handleEdit = (order: Order) => {
    setEditOrder(order);
    setModalOpen(true);
  };

  const handleNewOrder = () => {
    setEditOrder(null);
    setModalOpen(true);
  };

  const filtered = orders.filter(o =>
    !search || o.product.toLowerCase().includes(search.toLowerCase()) ||
    o.client_name?.toLowerCase().includes(search.toLowerCase())
  );

  const statuses = [
    { value: "", label: "Todos" },
    { value: "pending", label: "Pendentes" },
    { value: "production", label: "Em Producao" },
    { value: "finished", label: "Finalizados" },
    { value: "delivered", label: "Entregues" },
    { value: "cancelled", label: "Cancelados" },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-gray-800 dark:text-white">Pedidos</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">{orders.length} pedidos no total</p>
        </div>
        <button onClick={handleNewOrder} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Novo Pedido
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por produto ou cliente..." className="input-field pl-9" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {statuses.map(s => (
            <button key={s.value} onClick={() => setStatusFilter(s.value)}
              className={`px-3 py-2 rounded-xl text-xs font-medium transition-all whitespace-nowrap ${
                statusFilter === s.value
                  ? "bg-rose-500 text-white"
                  : "bg-rose-50 dark:bg-gray-800 text-rose-600 dark:text-gray-400 hover:bg-rose-100"
              }`}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => <SkeletonCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <Filter className="mx-auto text-rose-200 dark:text-gray-700 mb-4" size={48} />
          <p className="text-gray-500">Nenhum pedido encontrado</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(order => (
            <OrderCard key={order.id} order={order} isAdmin
              onEdit={handleEdit} onDelete={handleDelete} />
          ))}
        </div>
      )}

      <OrderModal
        order={editOrder}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={fetchOrders}
        clients={clients}
      />
    </div>
  );
};
