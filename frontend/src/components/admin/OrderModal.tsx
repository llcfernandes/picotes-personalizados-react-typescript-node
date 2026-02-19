import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import { Order } from "../../types";
import { ordersAPI } from "../../services/api";

interface Props {
  order?: Order | null;
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  clients?: { id: number; name: string }[];
}

const STATUSES = [
  { value: "pending", label: "Pendente" },
  { value: "production", label: "Em Producao" },
  { value: "finished", label: "Finalizado" },
  { value: "delivered", label: "Entregue" },
  { value: "cancelled", label: "Cancelado" },
];

export const OrderModal: React.FC<Props> = ({ order, isOpen, onClose, onSaved, clients }) => {
  const [form, setForm] = useState({
    product: "", observations: "", status: "pending", delivery_date: "", user_id: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (order) {
      setForm({
        product: order.product || "",
        observations: order.observations || "",
        status: order.status || "pending",
        delivery_date: order.delivery_date || "",
        user_id: String(order.user_id || ""),
      });
    } else {
      setForm({ product: "", observations: "", status: "pending", delivery_date: "", user_id: clients?.[0]?.id ? String(clients[0].id) : "" });
    }
  }, [order, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = {
        product: form.product,
        observations: form.observations || undefined,
        status: form.status,
        delivery_date: form.delivery_date || undefined,
        user_id: form.user_id ? Number(form.user_id) : undefined,
      };
      if (order) {
        await ordersAPI.update(order.id, data);
      } else {
        await ordersAPI.create(data);
      }
      onSaved();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || "Erro ao salvar pedido");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md animate-slide-up">
        <div className="flex items-center justify-between p-6 border-b border-rose-100 dark:border-gray-800">
          <h2 className="font-display text-xl font-bold text-rose-600 dark:text-rose-400">
            {order ? "Editar Pedido" : "Novo Pedido"}
          </h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-rose-50 dark:hover:bg-gray-800 text-gray-500">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {clients && !order && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cliente</label>
              <select value={form.user_id} onChange={e => setForm(f => ({ ...f, user_id: e.target.value }))}
                className="input-field">
                {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Produto *</label>
            <input value={form.product} onChange={e => setForm(f => ({ ...f, product: e.target.value }))}
              placeholder="Ex: Topo de bolo personalizado" className="input-field" required />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Observacoes</label>
            <textarea value={form.observations} onChange={e => setForm(f => ({ ...f, observations: e.target.value }))}
              placeholder="Detalhes especiais do pedido..." className="input-field resize-none" rows={3} />
          </div>

          {order && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
              <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="input-field">
                {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Data de entrega</label>
            <input type="date" value={form.delivery_date} onChange={e => setForm(f => ({ ...f, delivery_date: e.target.value }))}
              className="input-field" />
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancelar</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? "Salvando..." : order ? "Salvar" : "Criar Pedido"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
