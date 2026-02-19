// =============================================================
// src/components/layout/AdminLayout.tsx - Layout do painel admin
// =============================================================

import React, { useState, ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const navItems = [
  { path: '/admin', label: 'Dashboard', icon: '📊', exact: true },
  { path: '/admin/pedidos', label: 'Pedidos', icon: '📦' },
  { path: '/admin/clientes', label: 'Clientes', icon: '👥' },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { usuario, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path: string, exact?: boolean) => {
    if (exact) return location.pathname === path;
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex">
      {/* Overlay mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 flex flex-col
        bg-[var(--color-card)] border-r border-[var(--color-border)]
        transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Logo */}
        <div className="p-6 border-b border-[var(--color-border)]">
          <Link to="/admin" className="flex items-center gap-3">
            {/* LOGO PLACEHOLDER - Troque por: <img src="/logo.png" className="w-8 h-8" /> */}
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-400 to-rose-600 flex items-center justify-center text-white text-lg font-bold shadow-md">
              🎂
            </div>
            <div>
              {/* NOME DA EMPRESA - Troque aqui ou em CUSTOMIZATION.md */}
              <p className="font-display font-semibold text-sm text-[var(--color-text)]">Picotes</p>
              <p className="text-xs text-[var(--color-text-muted)]">Personalizados</p>
            </div>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(item => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setSidebarOpen(false)}
              className={`
                flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-body font-medium
                transition-all duration-200
                ${isActive(item.path, item.exact)
                  ? 'bg-rose-500 text-white shadow-md'
                  : 'text-[var(--color-text-muted)] hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600'
                }
              `}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Footer do sidebar */}
        <div className="p-4 border-t border-[var(--color-border)] space-y-2">
          {/* Usuário logado */}
          <div className="px-4 py-2">
            <p className="text-xs text-[var(--color-text-muted)] font-body">Logado como</p>
            <p className="text-sm font-medium text-[var(--color-text)] font-body truncate">{usuario?.nome}</p>
          </div>

          {/* Botão de tema */}
          <button
            onClick={toggleTheme}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-[var(--color-text-muted)] hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-all font-body"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
            {theme === 'dark' ? 'Modo Claro' : 'Modo Escuro'}
          </button>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all font-body"
          >
            <span>🚪</span>
            Sair
          </button>
        </div>
      </aside>

      {/* Conteúdo principal */}
      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        {/* Header mobile */}
        <header className="lg:hidden sticky top-0 z-20 flex items-center justify-between px-4 py-3 bg-[var(--color-card)] border-b border-[var(--color-border)]">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg text-[var(--color-text-muted)] hover:bg-rose-50 dark:hover:bg-rose-950/40"
          >
            ☰
          </button>
          <p className="font-display font-semibold text-[var(--color-text)]">Admin</p>
          <button onClick={toggleTheme} className="p-2 rounded-lg text-[var(--color-text-muted)] hover:bg-rose-50 dark:hover:bg-rose-950/40">
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </header>

        {/* Conteúdo */}
        <main className="flex-1 p-4 lg:p-8 animate-enter">
          {children}
        </main>
      </div>
    </div>
  );
}
