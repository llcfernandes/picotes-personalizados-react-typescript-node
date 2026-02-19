// =============================================================
// src/lib/api.ts - Configuração centralizada do Axios
// =============================================================
// Axios é uma biblioteca para fazer requisições HTTP.
// Aqui configuramos a URL base e interceptors (funções que
// rodam antes/depois de cada requisição).
// =============================================================

import axios from 'axios';

// URL base do backend
// Como configuramos o proxy no vite.config.ts, usamos '/api'
// Em produção, pode virar 'https://seubackend.railway.app/api'
const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// INTERCEPTOR DE REQUISIÇÃO: adiciona o token JWT automaticamente
// em todas as chamadas, se o usuário estiver logado
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('picotes_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// INTERCEPTOR DE RESPOSTA: trata erros globalmente
api.interceptors.response.use(
  (response) => response, // Sucesso: retorna normalmente
  (error) => {
    // Se o token expirou ou é inválido (401), faz logout
    if (error.response?.status === 401) {
      localStorage.removeItem('picotes_token');
      localStorage.removeItem('picotes_usuario');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// =============================================================
// src/lib/whatsapp.ts - Configuração do WhatsApp
// =============================================================
// PARA TROCAR O NÚMERO: altere a constante WHATSAPP_NUMBER abaixo.
// Formato: código do país + DDD + número (sem espaços ou símbolos)
// Exemplo Brasil: 5511999998888

export const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '5511999998888';

export function gerarMensagemWhatsApp(pedido: {
  id: number;
  clienteNome: string;
  produto: string;
  descricao?: string;
  status: string;
  observacoes?: string;
}) {
  const statusLabel: Record<string, string> = {
    pendente: '⏳ Pendente',
    em_producao: '🎨 Em Produção',
    finalizado: '✅ Finalizado',
    entregue: '📦 Entregue',
    cancelado: '❌ Cancelado',
  };

  const mensagem = `
🎂 *PICOTES PERSONALIZADOS*
━━━━━━━━━━━━━━━━
📋 *Pedido #${pedido.id}*
👤 *Cliente:* ${pedido.clienteNome}
🎁 *Produto:* ${pedido.produto}
${pedido.descricao ? `📝 *Descrição:* ${pedido.descricao}` : ''}
📊 *Status:* ${statusLabel[pedido.status] || pedido.status}
${pedido.observacoes ? `💬 *Observações:* ${pedido.observacoes}` : ''}
━━━━━━━━━━━━━━━━
  `.trim();

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensagem)}`;
  return url;
}
