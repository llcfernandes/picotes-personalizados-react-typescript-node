// src/pages/admin/AdminClientes.tsx

import React, { useEffect, useState } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import { Card, LoadingSpinner, EmptyState, Button } from '../../components/ui';
import api from '../../lib/api';
import { Usuario } from '../../types';

export default function AdminClientes() {
  const [clientes, setClientes] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [clienteSelecionado, setClienteSelecionado] = useState<(Usuario & { pedidos?: any[] }) | null>(null);

  useEffect(() => {
    api.get('/usuarios?role=cliente')
      .then(res => setClientes(res.data.usuarios))
      .finally(() => setLoading(false));
  }, []);

  const verDetalhes = async (cliente: Usuario) => {
    const res = await api.get(`/usuarios/${cliente.id}`);
    setClienteSelecionado(res.data);
  };

  const formatarData = (data?: string) => {
    if (!data) return '-';
    return new Date(data).toLocaleDateString('pt-BR');
  };

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-[var(--color-text)]">Clientes</h1>
        <p className="text-sm text-[var(--color-text-muted)] font-body">{clientes.length} clientes cadastrados</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Lista de clientes */}
        <div className="lg:col-span-2">
          {loading ? (
            <LoadingSpinner />
          ) : clientes.length === 0 ? (
            <EmptyState icon="👥" title="Nenhum cliente ainda" description="Os clientes aparecerão aqui após se cadastrarem." />
          ) : (
            <div className="space-y-3">
              {clientes.map(cliente => (
                <Card key={cliente.id} className={`cursor-pointer hover:border-rose-300 dark:hover:border-rose-700 transition-all ${clienteSelecionado?.usuario?.id === cliente.id ? 'border-rose-400' : ''}`}>
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-300 to-rose-500 flex items-center justify-center text-white font-display font-bold text-sm shrink-0">
                      {cliente.nome.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-body font-medium text-[var(--color-text)] text-sm truncate">{cliente.nome}</p>
                      <p className="text-xs text-[var(--color-text-muted)] font-body truncate">{cliente.email}</p>
                      {cliente.telefone && <p className="text-xs text-[var(--color-text-muted)] font-body">{cliente.telefone}</p>}
                      <p className="text-xs text-[var(--color-text-muted)] font-body">
                        Desde {formatarData(cliente.criado_em)}
                      </p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => verDetalhes(cliente)}>
                      Ver
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Detalhes do cliente */}
        <div>
          {clienteSelecionado ? (
            <Card>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-rose-300 to-rose-500 flex items-center justify-center text-white font-display font-bold">
                  {clienteSelecionado.usuario?.nome.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-body font-semibold text-[var(--color-text)]">{clienteSelecionado.usuario?.nome}</p>
                  <p className="text-xs text-[var(--color-text-muted)] font-body">{clienteSelecionado.usuario?.email}</p>
                </div>
              </div>

              {clienteSelecionado.usuario?.telefone && (
                <a
                  href={`https://wa.me/55${clienteSelecionado.usuario.telefone.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400 hover:underline mb-4 font-body"
                >
                  💬 {clienteSelecionado.usuario.telefone}
                </a>
              )}

              <div className="border-t border-[var(--color-border)] pt-4">
                <p className="text-xs font-body font-medium text-[var(--color-text-muted)] mb-2 uppercase tracking-wide">
                  Pedidos ({clienteSelecionado.pedidos?.length || 0})
                </p>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {clienteSelecionado.pedidos?.map((p: any) => (
                    <div key={p.id} className="text-xs font-body p-2 rounded-lg bg-rose-50 dark:bg-rose-950/20">
                      <div className="flex justify-between">
                        <span className="font-medium text-[var(--color-text)]">#{p.id} {p.produto}</span>
                        <span className={`
                          px-1.5 py-0.5 rounded-full text-xs
                          ${p.status === 'finalizado' ? 'bg-green-100 text-green-600' : 
                            p.status === 'pendente' ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'}
                        `}>{p.status}</span>
                      </div>
                    </div>
                  ))}
                  {!clienteSelecionado.pedidos?.length && (
                    <p className="text-xs text-[var(--color-text-muted)] font-body">Nenhum pedido</p>
                  )}
                </div>
              </div>
            </Card>
          ) : (
            <Card className="flex items-center justify-center text-center py-12">
              <div>
                <span className="text-4xl">👆</span>
                <p className="text-sm text-[var(--color-text-muted)] font-body mt-3">
                  Clique em "Ver" para ver os detalhes de um cliente
                </p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
