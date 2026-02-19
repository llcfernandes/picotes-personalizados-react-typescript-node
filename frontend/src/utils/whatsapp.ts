// Configuração central do WhatsApp
// MUDE APENAS AQUI para alterar o número!
export const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || "5511999999999";

export const STATUS_LABELS: Record<string, string> = {
  pending: "Pendente",
  production: "Em Produção",
  finished: "Finalizado",
  delivered: "Entregue",
  cancelled: "Cancelado",
};

export const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  production: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  finished: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  delivered: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

interface OrderForWhatsApp {
  id: number;
  client_name?: string;
  product: string;
  observations?: string;
  status: string;
  delivery_date?: string;
}

export const generateWhatsAppLink = (order: OrderForWhatsApp): string => {
  const statusLabel = STATUS_LABELS[order.status] || order.status;
  const deliveryInfo = order.delivery_date
    ? `\nData de entrega: ${new Date(order.delivery_date).toLocaleDateString("pt-BR")}`
    : "";

  const message = [
    `*Picotes Personalizados* 🌸`,
    ``,
    `Olá! Aqui estão os detalhes do meu pedido:`,
    ``,
    `*Pedido:* #${order.id.toString().padStart(4, "0")}`,
    `*Cliente:* ${order.client_name || "Cliente"}`,
    `*Produto:* ${order.product}`,
    order.observations ? `*Observações:* ${order.observations}` : null,
    `*Status:* ${statusLabel}`,
    deliveryInfo,
  ]
    .filter(Boolean)
    .join("\n");

  const encoded = encodeURIComponent(message);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
};
