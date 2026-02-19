// src/pages/admin/AdminPedidoForm.tsx - Criar e editar pedidos

import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AdminLayout from '../../components/layout/AdminLayout';
import { Card, Button, Input, Textarea, Select, LoadingSpinner } from '../../components/ui';
import api from '../../lib/api';

interface FormData {
  produto: string;
  descricao: string;
  observacoes: string;
  status: string;
  valor: string;
  data_entrega: string;
  cliente_id: string;
}

interface Cliente { id: number; nome: string; email: string; }

export default function AdminPedidoForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdicao = Boolean(id);

  const [form, setForm] = useState<FormData>({
    produto: '', descricao: '', observacoes: '',
    status: 'pendente', valor: '', data_entrega: '', cliente_id: '',
  });
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingDados, setLoadingDados] = useState(isEdicao);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  useEffect(() => {
    // Carrega lista de clientes para o select
    api.get('/usuarios?role=cliente').then(res => setClientes(res.data.usuarios));

    // Se for edição, carrega os dados do pedido
    if (isEdicao) {
      api.get(`/pedidos/${id}`)
        .then(res => {
          const p = res.data.pedido;
          setForm({
            produto: p.produto || '',
            descricao: p.descricao || '',
            observacoes: p.observacoes || '',
            status: p.status || 'pendente',
            valor: p.valor?.toString() || '',
            data_entrega: p.data_entrega ? p.data_entrega.split('T')[0] : '',
            cliente_id: p.cliente_id?.toString() || '',
          });
        })
        .finally(() => setLoadingDados(false));
    }
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setSucesso('');
    setLoading(true);

    const payload = {
      ...form,
      valor: form.valor ? parseFloat(form.valor) : null,
      cliente_id: form.cliente_id ? parseInt(form.cliente_id) : undefined,
      data_entrega: form.data_entrega || null,
    };

    try {
      if (isEdicao) {
        await api.put(`/pedidos/${id}`, payload);
        setSucesso('Pedido atualizado com sucesso!');
      } else {
        await api.post('/pedidos', payload);
        setSucesso('Pedido criado com sucesso!');
        setTimeout(() => navigate('/admin/pedidos'), 1500);
      }
    } catch (err: any) {
      setErro(err.response?.data?.erro || 'Erro ao salvar pedido.');
    } finally {
      setLoading(false);
    }
  };

  if (loadingDados) return <AdminLayout><LoadingSpinner /></AdminLayout>;

  return (
    <AdminLayout>
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button onClick={() => navigate(-1)} className="text-sm text-[var(--color-text-muted)] font-body hover:text-rose-500 mb-3 flex items-center gap-1">
            ← Voltar
          </button>
          <h1 className="font-display text-2xl font-bold text-[var(--color-text)]">
            {isEdicao ? `Editar Pedido #${id}` : 'Novo Pedido'}
          </h1>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Cliente */}
            {!isEdicao && (
              <Select
                label="Cliente *"
                value={form.cliente_id}
                onChange={e => setForm(p => ({...p, cliente_id: e.target.value}))}
                options={[
                  { value: '', label: 'Selecione o cliente...' },
                  ...clientes.map(c => ({ value: c.id.toString(), label: `${c.nome} (${c.email})` })),
                ]}
              />
            )}

            {/* Produto */}
            <Input
              label="Produto *"
              placeholder="Ex: Topo de bolo personalizado - tema flores"
              value={form.produto}
              onChange={e => setForm(p => ({...p, produto: e.target.value}))}
              required
            />

            {/* Descrição */}
            <Textarea
              label="Descrição do pedido"
              placeholder="Descreva os detalhes do que o cliente quer..."
              value={form.descricao}
              onChange={e => setForm(p => ({...p, descricao: e.target.value}))}
              rows={3}
            />

            {/* Observações internas */}
            <Textarea
              label="Observações internas (somente admin vê)"
              placeholder="Notas da produção, combinações de preço, etc..."
              value={form.observacoes}
              onChange={e => setForm(p => ({...p, observacoes: e.target.value}))}
              rows={2}
            />

            {/* Status e valor */}
            <div className="grid grid-cols-2 gap-4">
              <Select
                label="Status"
                value={form.status}
                onChange={e => setForm(p => ({...p, status: e.target.value}))}
                options={[
                  { value: 'pendente', label: '⏳ Pendente' },
                  { value: 'em_producao', label: '🎨 Em Produção' },
                  { value: 'finalizado', label: '✅ Finalizado' },
                  { value: 'entregue', label: '📦 Entregue' },
                  { value: 'cancelado', label: '❌ Cancelado' },
                ]}
              />
              <Input
                label="Valor (R$)"
                type="number"
                step="0.01"
                min="0"
                placeholder="0,00"
                value={form.valor}
                onChange={e => setForm(p => ({...p, valor: e.target.value}))}
                hint="Combinado no WhatsApp"
              />
            </div>

            {/* Data de entrega */}
            <Input
              label="Data de entrega (opcional)"
              type="date"
              value={form.data_entrega}
              onChange={e => setForm(p => ({...p, data_entrega: e.target.value}))}
            />

            {/* Feedback */}
            {erro && (
              <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-xl p-3">
                <p className="text-sm text-red-600 dark:text-red-400 font-body">{erro}</p>
              </div>
            )}
            {sucesso && (
              <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-xl p-3">
                <p className="text-sm text-green-600 dark:text-green-400 font-body">✅ {sucesso}</p>
              </div>
            )}

            {/* Botões */}
            <div className="flex gap-3 pt-2">
              <Button type="button" variant="ghost" onClick={() => navigate(-1)}>Cancelar</Button>
              <Button type="submit" loading={loading} className="flex-1">
                {isEdicao ? 'Salvar alterações' : 'Criar pedido'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </AdminLayout>
  );
}
