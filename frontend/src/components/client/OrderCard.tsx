import React, { useState } from "react";
import { MessageCircle, Trash2, Edit, X } from "lucide-react";
import { Order } from "../../types";
import { StatusBadge } from "../ui/StatusBadge";
import { generateWhatsAppLink } from "../../utils/whatsapp";
import { formatDate, formatOrderId } from "../../utils/format";

interface Props {
  order: Order;
  isAdmin?: boolean;
  onEdit?: (order: Order) => void;
  onDelete?: (id: number) => void;
  onCancel?: (id: number) => void;
}

export const OrderCard: React.FC<Props> = ({ order, isAdmin, onEdit, onDelete, onCancel }) => {
  const [cancelStep, setCancelStep] = useState(0);

  const handleCancelFlow = () => {
    if (cancelStep === 0) {
      setCancelStep(1);
    } else if (cancelStep === 1) {
      window.open(generateWhatsAppLink(order), "_blank");
      setCancelStep(2);
    } else if (cancelStep === 2) {
      onCancel?.(order.id);
      setCancelStep(0);
    }
  };

  return (
    <div className="card-glass rounded-2xl p-5 animate-slide-up hover:shadow-lg transition-all duration-300">
      <div className="flex items-start justify-between mb-3">
        <div>
          <span className="font-mono text-xs text-rose-400 font-bold">{formatOrderId(order.id)}</span>
          <h3 className="font-semibold text-gray-800 dark:text-white mt-0.5">{order.product}</h3>
          {order.client_name && (
            <p className="text-sm text-gray-500 dark:text-gray-400">{order.client_name}</p>
          )}
        </div>
        <StatusBadge status={order.status} />
      </div>

      {order.observations && (
        <p className="text-sm text-gray-600 dark:text-gray-400 bg-rose-50 dark:bg-rose-900/20 rounded-xl px-3 py-2 mb-3">
          📝 {order.observations}
        </p>
      )}

      <div className="flex gap-4 text-xs text-gray-400 mb-4">
        <span>Criado: {formatDate(order.created_at)}</span>
        {order.delivery_date && <span>Entrega: {formatDate(order.delivery_date)}</span>}
      </div>

      {cancelStep > 0 && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3 mb-3 animate-fade-in">
          {cancelStep === 1 && (
            <div>
              <p className="text-sm font-semibold text-red-600 mb-1">Para cancelar, avise no WhatsApp!</p>
              <button onClick={handleCancelFlow} className="text-xs bg-green-500 hover:bg-green-600 text-white px-3 py-1.5 rounded-lg flex items-center gap-1 mt-2">
                <MessageCircle size={12} /> Abrir WhatsApp
              </button>
            </div>
          )}
          {cancelStep === 2 && (
            <div>
              <p className="text-sm font-semibold text-red-600 mb-2">Ja avisou no WhatsApp?</p>
              <div className="flex gap-2">
                <button onClick={handleCancelFlow} className="text-xs bg-red-500 text-white px-3 py-1.5 rounded-lg">
                  Sim, cancelar pedido
                </button>
                <button onClick={() => setCancelStep(0)} className="text-xs bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-3 py-1.5 rounded-lg">
                  Nao, voltar
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex gap-2 flex-wrap">
        <a href={generateWhatsAppLink(order)} target="_blank" rel="noopener noreferrer"
          className="flex items-center gap-1.5 px-3 py-2 bg-green-500 hover:bg-green-600 text-white text-xs rounded-xl transition-colors">
          <MessageCircle size={14} /> WhatsApp
        </a>
        {isAdmin && onEdit && (
          <button onClick={() => onEdit(order)} className="flex items-center gap-1.5 px-3 py-2 btn-secondary text-xs">
            <Edit size={14} /> Editar
          </button>
        )}
        {isAdmin && onDelete && (
          <button onClick={() => onDelete(order.id)} className="flex items-center gap-1.5 px-3 py-2 text-xs bg-red-50 hover:bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl transition-colors">
            <Trash2 size={14} /> Excluir
          </button>
        )}
        {!isAdmin && order.status !== "cancelled" && onCancel && (
          <button onClick={handleCancelFlow} className="flex items-center gap-1.5 px-3 py-2 text-xs bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl transition-colors">
            <X size={14} /> Cancelar
          </button>
        )}
      </div>
    </div>
  );
};
