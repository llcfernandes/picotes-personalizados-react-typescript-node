// src/pages/auth/LoginPage.tsx

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Button, Input, Card } from '../../components/ui';

export default function LoginPage() {
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', senha: '' });
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setLoading(true);

    try {
      await login(form.email, form.senha);
      // Redireciona baseado no role (o AuthContext já tem o usuário)
      const usuarioStr = localStorage.getItem('picotes_usuario');
      if (usuarioStr) {
        const usuario = JSON.parse(usuarioStr);
        navigate(usuario.role === 'admin' ? '/admin' : '/area-cliente');
      }
    } catch (err: any) {
      setErro(err.response?.data?.erro || 'Erro ao fazer login. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex items-center justify-center p-4">
      {/* Fundo decorativo */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-rose-100 dark:bg-rose-950/20 blur-3xl opacity-60" />
      </div>

      <div className="w-full max-w-md animate-enter">
        {/* Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-400 to-rose-600 flex items-center justify-center text-white text-2xl shadow-lg">
              🎂
            </div>
            <span className="font-display font-semibold text-xl text-[var(--color-text)]">Picotes Personalizados</span>
          </Link>
          <h1 className="font-display text-2xl font-bold text-[var(--color-text)]">Bem-vinda de volta! 👋</h1>
          <p className="text-sm text-[var(--color-text-muted)] font-body mt-1">Entre na sua conta para continuar</p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="E-mail"
              type="email"
              placeholder="seu@email.com"
              value={form.email}
              onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
              required
            />
            <Input
              label="Senha"
              type="password"
              placeholder="••••••••"
              value={form.senha}
              onChange={e => setForm(p => ({ ...p, senha: e.target.value }))}
              required
            />

            {erro && (
              <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-xl p-3">
                <p className="text-sm text-red-600 dark:text-red-400 font-body">{erro}</p>
              </div>
            )}

            <Button type="submit" className="w-full" loading={loading} size="lg">
              Entrar
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-[var(--color-text-muted)] font-body">
              Não tem conta?{' '}
              <Link to="/cadastro" className="text-rose-500 hover:text-rose-600 font-medium">
                Cadastre-se grátis
              </Link>
            </p>
          </div>
        </Card>

        <div className="mt-4 flex justify-between items-center">
          <Link to="/" className="text-xs text-[var(--color-text-muted)] font-body hover:text-rose-500">
            ← Voltar ao site
          </Link>
          <button onClick={toggleTheme} className="text-xs text-[var(--color-text-muted)] font-body hover:text-rose-500">
            {theme === 'dark' ? '☀️ Modo Claro' : '🌙 Modo Escuro'}
          </button>
        </div>
      </div>
    </div>
  );
}
