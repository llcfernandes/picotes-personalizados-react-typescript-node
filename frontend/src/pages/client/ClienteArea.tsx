// src/pages/client/ClienteArea.tsx - Área do cliente

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { WHATSAPP_NUMBER } from '../../lib/api';

export default function ClienteArea() {
  const { usuario, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); };

  const abrirWhatsApp = () => {
    const msg = encodeURIComponent(`Olá! Meu nome é ${usuario?.nome} e gostaria de fazer um pedido 🎂`);
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      {/* Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 bg-[var(--color-card)]/80 backdrop-blur-md border-b border-[var(--color-border)]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-400 to-rose-600 flex items-center justify-center text-white text-lg shadow-md">🎂</div>
          <span className="font-display font-semibold text-[var(--color-text)]">Picotes Personalizados</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={toggleTheme} className="p-2 rounded-lg text-[var(--color-text-muted)] hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-all">
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <button onClick={handleLogout} className="text-sm text-[var(--color-text-muted)] hover:text-rose-500 font-body transition-colors">
            Sair
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-12">
        {/* Boas-vindas */}
        <div className="text-center mb-10 animate-enter">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-rose-300 to-rose-500 flex items-center justify-center text-white font-display font-bold text-3xl shadow-lg mx-auto mb-4">
            {usuario?.nome.charAt(0).toUpperCase()}
          </div>
          <h1 className="font-display text-2xl font-bold text-[var(--color-text)]">
            Olá, {usuario?.nome.split(' ')[0]}! 🌸
          </h1>
          <p className="text-[var(--color-text-muted)] font-body text-sm mt-1">
            Aqui você pode acompanhar seus pedidos
          </p>
        </div>

        {/* Cards de ação */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <Link
            to="/area-cliente/pedidos"
            className="bg-[var(--color-card)] border border-[var(--color-border)] rounded-2xl p-6 hover:border-rose-300 dark:hover:border-rose-700 transition-all group"
          >
            <div className="text-3xl mb-3">📦</div>
            <h2 className="font-display font-semibold text-[var(--color-text)] mb-1">Meus Pedidos</h2>
            <p className="text-sm text-[var(--color-text-muted)] font-body">Veja o status de todos os seus pedidos</p>
            <span className="inline-block mt-3 text-xs text-rose-500 font-body group-hover:translate-x-1 transition-transform">Ver pedidos →</span>
          </Link>

          <button
            onClick={abrirWhatsApp}
            className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-2xl p-6 hover:border-green-400 transition-all text-left group"
          >
            <div className="text-3xl mb-3">💬</div>
            <h2 className="font-display font-semibold text-[var(--color-text)] mb-1">Novo Pedido</h2>
            <p className="text-sm text-[var(--color-text-muted)] font-body">Faça seu pedido direto no WhatsApp</p>
            <span className="inline-block mt-3 text-xs text-green-600 dark:text-green-400 font-body group-hover:translate-x-1 transition-transform">Abrir WhatsApp →</span>
          </button>
        </div>

        {/* Info do pagamento */}
        <div className="bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800 rounded-2xl p-5">
          <div className="flex gap-3">
            <span className="text-2xl">💡</span>
            <div>
              <p className="font-body font-medium text-[var(--color-text)] text-sm mb-1">Sobre os pagamentos</p>
              <p className="font-body text-xs text-[var(--color-text-muted)]">
                Os pagamentos são realizados via Pix diretamente pelo WhatsApp. 
                Após combinarmos os detalhes, você receberá a chave Pix para confirmar seu pedido.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
