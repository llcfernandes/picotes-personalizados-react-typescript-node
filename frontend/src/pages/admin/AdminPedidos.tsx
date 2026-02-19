// src/pages/admin/AdminPedidos.tsx

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/layout/AdminLayout';
import { Card, Button, StatusBadge, LoadingSpinner, EmptyState, ConfirmModal, Select } from '../../components/ui';
import api from '../../lib/api';
import { gerarMensagemWhatsApp } from '../../lib/api';
import { Pedido } from '../../types';

export default function AdminPedidos() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroStatus, setFiltroStatus] = useState('');
  const [pedidoExcluir, setPedidoExcluir] = useState<number | null>(null);
  const [excluindo, setExcluindo] = useState(false);

  const buscarPedidos = async () => {
    setLoading(true);
    try {
      const params = filtroStatus ? `?status=${filtroStatus}` : '';
      const res = await api.get(`/pedidos${params}`);
      setPedidos(res.data.pedidos);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { buscarPedidos(); }, [filtroStatus]);

  const handleExcluir = async () => {
    if (!pedidoExcluir) return;
    setExcluindo(true);
    try {
      await api.delete(`/pedidos/${pedidoExcluir}`);
      setPedidos(prev => prev.filter(p => p.id !== pedidoExcluir));
      setPedidoExcluir(null);
    } catch {
      alert('Erro ao excluir pedido.');
    } finally {
      setExcluindo(false);
    }
  };

  const handleWhatsApp = (pedido: Pedido) => {
    const url = gerarMensagemWhatsApp({
      id: pedido.id,
      clienteNome: pedido.cliente_nome || '',
      produto: pedido.produto,
      descricao: pedido.descricao,
      status: pedido.status,
      observacoes: pedido.observacoes,
    });
    window.open(url, '_blank');
  };

  const formatarData = (data: string) => {
    return new Date(data).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' });
  };

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--color-text)]">Pedidos</h1>
          <p className="text-sm text-[var(--color-text-muted)] font-body">{pedidos.length} pedidos encontrados</p>
        </div>
        <div className="flex gap-3">
          <Select
            options={[
              { value: '', label: 'Todos os status' },
              { value: 'pendente', label: '⏳ Pendente' },
              { value: 'em_producao', label: '🎨 Em Produção' },
              { value: 'finalizado', label: '✅ Finalizado' },
              { value: 'entregue', label: '📦 Entregue' },
              { value: 'cancelado', label: '❌ Cancelado' },
            ]}
            value={filtroStatus}
            onChange={e => setFiltroStatus(e.target.value)}
            className="text-sm"
          />
          <Link to="/admin/pedidos/novo">
            <Button variant="primary">+ Novo</Button>
          </Link>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : pedidos.length === 0 ? (
        <EmptyState icon="📭" title="Nenhum pedido encontrado" description="Crie o primeiro pedido ou ajuste os filtros." />
      ) : (
        <div className="space-y-3">
          {pedidos.map(pedido => (
            <Card key={pedido.id} className="hover:border-rose-300 dark:hover:border-rose-700 transition-all">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                {/* ID + info */}
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="w-10 h-10 shrink-0 rounded-xl bg-rose-100 dark:bg-rose-950/50 flex items-center justify-center text-xs font-body font-bold text-rose-500">
                    #{pedido.id}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <p className="font-body font-semibold text-[var(--color-text)] text-sm">{pedido.cliente_nome}</p>
                      <StatusBadge status={pedido.status} />
                    </div>
                    <p className="text-sm text-[var(--color-text-muted)] font-body truncate">{pedido.produto}</p>
                    {pedido.descricao && (
                      <p className="text-xs text-[var(--color-text-muted)] font-body mt-0.5 truncate">{pedido.descricao}</p>
                    )}
                    <p className="text-xs text-[var(--color-text-muted)] font-body mt-1">
                      📅 {formatarData(pedido.criado_em)}
                      {pedido.data_entrega && ` · Entrega: ${formatarData(pedido.data_entrega)}`}
                      {pedido.valor && ` · R$ ${pedido.valor.toFixed(2)}`}
                    </p>
                  </div>
                </div>

                {/* Ações */}
                <div className="flex gap-2 shrink-0 flex-wrap">
                  <Button
                    variant="whatsapp"
                    size="sm"
                    onClick={() => handleWhatsApp(pedido)}
                    title="Enviar por WhatsApp"
                  >
                    💬
                  </Button>
                  <Link to={`/admin/pedidos/${pedido.id}/editar`}>
                    <Button variant="secondary" size="sm">Editar</Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setPedidoExcluir(pedido.id)}
                    className="text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                  >
                    🗑️
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modal de confirmação de exclusão */}
      <ConfirmModal
        open={pedidoExcluir !== null}
        title="Excluir pedido?"
        danger
        confirmLabel={excluindo ? 'Excluindo...' : 'Sim, excluir'}
        onConfirm={handleExcluir}
        onCancel={() => setPedidoExcluir(null)}
      >
        <p>Esta ação é permanente e não pode ser desfeita. Tem certeza que deseja excluir o pedido #{pedidoExcluir}?</p>
      </ConfirmModal>
    </AdminLayout>
  );
}
