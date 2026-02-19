// src/pages/client/ClientePedidos.tsx - Pedidos do cliente com fluxo de cancelamento

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Card, Button, StatusBadge, LoadingSpinner, EmptyState } from '../../components/ui';
import api from '../../lib/api';
import { gerarMensagemWhatsApp } from '../../lib/api';
import { Pedido } from '../../types';

// Estados do fluxo de cancelamento
type FluxoCancelamento = 'idle' | 'confirmar_whatsapp' | 'aguardando_confirmacao';

export default function ClientePedidos() {
  const { usuario } = useAuth();
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelando, setCancelando] = useState<number | null>(null);
  const [fluxo, setFluxo] = useState<FluxoCancelamento>('idle');

  useEffect(() => {
    api.get('/pedidos')
      .then(res => setPedidos(res.data.pedidos))
      .finally(() => setLoading(false));
  }, []);

  const iniciarCancelamento = (pedidoId: number) => {
    setCancelando(pedidoId);
    setFluxo('confirmar_whatsapp');
  };

  const abrirWhatsAppCancelamento = () => {
    const pedido = pedidos.find(p => p.id === cancelando);
    if (!pedido) return;
    const msg = encodeURIComponent(
      `Olá! Preciso cancelar meu pedido:\n\n📋 Pedido #${pedido.id}\n🎁 Produto: ${pedido.produto}\n\nPor favor, confirme o cancelamento.`
    );
    window.open(`https://wa.me/${import.meta.env.VITE_WHATSAPP_NUMBER || '5511999998888'}?text=${msg}`, '_blank');
    setFluxo('aguardando_confirmacao');
  };

  const confirmarCancelamento = async () => {
    if (!cancelando) return;
    try {
      await api.patch(`/pedidos/${cancelando}/cancelar`, { confirmado: true });
      setPedidos(prev => prev.map(p => p.id === cancelando ? { ...p, status: 'cancelado' } : p));
      setFluxo('idle');
      setCancelando(null);
    } catch {
      alert('Erro ao cancelar pedido. Tente novamente.');
    }
  };

  const formatarData = (data: string) => {
    return new Date(data).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      {/* Header */}
      <header className="sticky top-0 z-20 flex items-center gap-4 px-6 py-4 bg-[var(--color-card)]/80 backdrop-blur-md border-b border-[var(--color-border)]">
        <Link to="/area-cliente" className="text-[var(--color-text-muted)] hover:text-rose-500 transition-colors font-body text-sm">← Voltar</Link>
        <h1 className="font-display font-semibold text-[var(--color-text)]">Meus Pedidos</h1>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-8">
        {loading ? (
          <LoadingSpinner />
        ) : pedidos.length === 0 ? (
          <EmptyState icon="📭" title="Nenhum pedido ainda" description="Quando você fizer um pedido pelo WhatsApp, ele aparecerá aqui." />
        ) : (
          <div className="space-y-4">
            {pedidos.map(pedido => (
              <Card key={pedido.id} className="animate-enter">
                {/* Header do card */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-body text-[var(--color-text-muted)] bg-rose-100 dark:bg-rose-950/50 px-2 py-0.5 rounded-full">
                        #{pedido.id}
                      </span>
                      <StatusBadge status={pedido.status} />
                    </div>
                    <h3 className="font-body font-semibold text-[var(--color-text)]">{pedido.produto}</h3>
                  </div>
                  {pedido.valor && (
                    <span className="text-rose-600 dark:text-rose-400 font-display font-bold shrink-0">
                      R$ {pedido.valor.toFixed(2)}
                    </span>
                  )}
                </div>

                {/* Detalhes */}
                {pedido.descricao && (
                  <p className="text-sm text-[var(--color-text-muted)] font-body mb-3">{pedido.descricao}</p>
                )}

                <div className="text-xs text-[var(--color-text-muted)] font-body space-y-0.5 mb-4">
                  <p>📅 Pedido em {formatarData(pedido.criado_em)}</p>
                  {pedido.data_entrega && <p>🚚 Entrega prevista: {formatarData(pedido.data_entrega)}</p>}
                </div>

                {/* Ações */}
                {pedido.status !== 'cancelado' && pedido.status !== 'entregue' && (
                  <div className="border-t border-[var(--color-border)] pt-3">
                    {/* Fluxo de cancelamento para ESTE pedido */}
                    {cancelando === pedido.id ? (
                      <div className="space-y-3">
                        {fluxo === 'confirmar_whatsapp' && (
                          <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
                            <p className="text-sm font-body text-amber-800 dark:text-amber-300 mb-3">
                              ⚠️ Para cancelar, avise no WhatsApp!
                            </p>
                            <div className="flex gap-2">
                              <Button variant="whatsapp" size="sm" onClick={abrirWhatsAppCancelamento}>
                                💬 Avisar no WhatsApp
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => { setFluxo('idle'); setCancelando(null); }}>
                                Voltar
                              </Button>
                            </div>
                          </div>
                        )}

                        {fluxo === 'aguardando_confirmacao' && (
                          <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
                            <p className="text-sm font-body text-blue-800 dark:text-blue-300 mb-3">
                              Você já enviou a mensagem no WhatsApp?
                            </p>
                            <div className="flex gap-2">
                              <Button size="sm" onClick={confirmarCancelamento}>
                                ✅ Já avisei
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => setFluxo('confirmar_whatsapp')}>
                                Voltar
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                        onClick={() => iniciarCancelamento(pedido.id)}
                      >
                        Cancelar pedido
                      </Button>
                    )}
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
