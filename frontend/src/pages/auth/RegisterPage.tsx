// src/pages/auth/RegisterPage.tsx

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button, Input, Card } from '../../components/ui';
import api from '../../lib/api';

export default function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ nome: '', email: '', telefone: '', senha: '', confirmarSenha: '' });
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');

    if (form.senha !== form.confirmarSenha) {
      setErro('As senhas não coincidem.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/registrar', {
        nome: form.nome,
        email: form.email,
        telefone: form.telefone,
        senha: form.senha,
      });
      // Faz login automático após cadastro
      await login(form.email, form.senha);
      navigate('/area-cliente');
    } catch (err: any) {
      setErro(err.response?.data?.erro || 'Erro ao criar conta.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex items-center justify-center p-4">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-rose-100 dark:bg-rose-950/20 blur-3xl opacity-60" />
      </div>

      <div className="w-full max-w-md animate-enter">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-400 to-rose-600 flex items-center justify-center text-white text-2xl shadow-lg">🎂</div>
            <span className="font-display font-semibold text-xl text-[var(--color-text)]">Picotes Personalizados</span>
          </Link>
          <h1 className="font-display text-2xl font-bold text-[var(--color-text)]">Criar conta 🎉</h1>
          <p className="text-sm text-[var(--color-text-muted)] font-body mt-1">Acompanhe seus pedidos com facilidade</p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Nome completo" placeholder="Seu nome" value={form.nome} onChange={e => setForm(p => ({...p, nome: e.target.value}))} required />
            <Input label="E-mail" type="email" placeholder="seu@email.com" value={form.email} onChange={e => setForm(p => ({...p, email: e.target.value}))} required />
            <Input label="WhatsApp" type="tel" placeholder="(11) 99999-9999" value={form.telefone} onChange={e => setForm(p => ({...p, telefone: e.target.value}))} />
            <Input label="Senha" type="password" placeholder="Mínimo 6 caracteres" value={form.senha} onChange={e => setForm(p => ({...p, senha: e.target.value}))} required />
            <Input label="Confirmar senha" type="password" placeholder="Repita a senha" value={form.confirmarSenha} onChange={e => setForm(p => ({...p, confirmarSenha: e.target.value}))} required />

            {erro && (
              <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-xl p-3">
                <p className="text-sm text-red-600 dark:text-red-400 font-body">{erro}</p>
              </div>
            )}

            <Button type="submit" className="w-full" loading={loading} size="lg">
              Criar conta grátis
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-[var(--color-text-muted)] font-body">
              Já tem conta?{' '}
              <Link to="/login" className="text-rose-500 hover:text-rose-600 font-medium">Entrar</Link>
            </p>
          </div>
        </Card>

        <div className="mt-4">
          <Link to="/" className="text-xs text-[var(--color-text-muted)] font-body hover:text-rose-500">← Voltar ao site</Link>
        </div>
      </div>
    </div>
  );
}
