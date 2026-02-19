// =============================================================
// src/components/ui/index.tsx - Componentes UI reutilizáveis
// =============================================================

import React, { ReactNode, ButtonHTMLAttributes, InputHTMLAttributes } from 'react';

// ---- BOTÃO ----
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'whatsapp';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children: ReactNode;
}

export function Button({ 
  variant = 'primary', 
  size = 'md', 
  loading = false, 
  children, 
  className = '',
  disabled,
  ...props 
}: ButtonProps) {
  const base = 'inline-flex items-center justify-center gap-2 font-body font-medium rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-rose-400 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'bg-rose-500 hover:bg-rose-600 active:bg-rose-700 text-white shadow-md hover:shadow-rose-200 dark:hover:shadow-rose-900',
    secondary: 'bg-rose-50 dark:bg-rose-950 hover:bg-rose-100 dark:hover:bg-rose-900 text-rose-600 dark:text-rose-300 border border-rose-200 dark:border-rose-800',
    ghost: 'hover:bg-rose-50 dark:hover:bg-rose-950 text-rose-600 dark:text-rose-300',
    danger: 'bg-red-500 hover:bg-red-600 text-white shadow-md',
    whatsapp: 'bg-green-500 hover:bg-green-600 text-white shadow-md',
  };

  const sizes = {
    sm: 'text-xs px-3 py-1.5',
    md: 'text-sm px-4 py-2.5',
    lg: 'text-base px-6 py-3',
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
      )}
      {children}
    </button>
  );
}

// ---- INPUT ----
interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export function Input({ label, error, hint, className = '', id, ...props }: InputProps) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
  
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-[var(--color-text)] font-body">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`
          w-full px-4 py-2.5 rounded-xl border text-sm font-body
          bg-white dark:bg-rose-950/30
          border-rose-200 dark:border-rose-800
          text-[var(--color-text)] placeholder:text-rose-300 dark:placeholder:text-rose-700
          focus:outline-none focus:ring-2 focus:ring-rose-400 focus:border-transparent
          transition-all duration-200
          ${error ? 'border-red-400 focus:ring-red-400' : ''}
          ${className}
        `}
        {...props}
      />
      {hint && !error && <p className="text-xs text-[var(--color-text-muted)]">{hint}</p>}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

// ---- TEXTAREA ----
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function Textarea({ label, error, className = '', ...props }: TextareaProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-sm font-medium text-[var(--color-text)] font-body">{label}</label>}
      <textarea
        className={`
          w-full px-4 py-2.5 rounded-xl border text-sm font-body resize-none
          bg-white dark:bg-rose-950/30
          border-rose-200 dark:border-rose-800
          text-[var(--color-text)] placeholder:text-rose-300 dark:placeholder:text-rose-700
          focus:outline-none focus:ring-2 focus:ring-rose-400 focus:border-transparent
          transition-all duration-200
          ${error ? 'border-red-400' : ''}
          ${className}
        `}
        rows={3}
        {...props}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

// ---- SELECT ----
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
}

export function Select({ label, error, options, className = '', ...props }: SelectProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-sm font-medium text-[var(--color-text)] font-body">{label}</label>}
      <select
        className={`
          w-full px-4 py-2.5 rounded-xl border text-sm font-body
          bg-white dark:bg-rose-950/30
          border-rose-200 dark:border-rose-800
          text-[var(--color-text)]
          focus:outline-none focus:ring-2 focus:ring-rose-400 focus:border-transparent
          transition-all duration-200
          ${className}
        `}
        {...props}
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

// ---- CARD ----
export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`
      bg-[var(--color-card)] border border-[var(--color-border)]
      rounded-2xl shadow-sm p-6
      transition-all duration-200
      ${className}
    `}>
      {children}
    </div>
  );
}

// ---- STATUS BADGE ----
export function StatusBadge({ status }: { status: string }) {
  const configs: Record<string, { label: string; classes: string }> = {
    pendente: { label: 'Pendente', classes: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
    em_producao: { label: 'Em Produção', classes: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
    finalizado: { label: 'Finalizado', classes: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
    entregue: { label: 'Entregue', classes: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
    cancelado: { label: 'Cancelado', classes: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' },
  };

  const config = configs[status] || { label: status, classes: 'bg-gray-100 text-gray-600' };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium font-body ${config.classes}`}>
      {config.label}
    </span>
  );
}

// ---- SKELETON ----
export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`skeleton ${className}`} />;
}

// ---- MODAL DE CONFIRMAÇÃO ----
interface ModalProps {
  open: boolean;
  title: string;
  children: ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
  confirmLabel?: string;
  danger?: boolean;
}

export function ConfirmModal({ open, title, children, onConfirm, onCancel, confirmLabel = 'Confirmar', danger = false }: ModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative bg-[var(--color-card)] border border-[var(--color-border)] rounded-2xl p-6 w-full max-w-md shadow-2xl animate-enter">
        <h3 className="font-display text-lg font-semibold text-[var(--color-text)] mb-3">{title}</h3>
        <div className="text-sm text-[var(--color-text-muted)] mb-6 font-body">{children}</div>
        <div className="flex gap-3 justify-end">
          <Button variant="ghost" onClick={onCancel}>Cancelar</Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}

// ---- LOADING SPINNER ----
export function LoadingSpinner({ text = 'Carregando...' }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16">
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 rounded-full border-4 border-rose-100 dark:border-rose-950" />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-rose-500 animate-spin" />
      </div>
      <p className="text-sm text-[var(--color-text-muted)] font-body">{text}</p>
    </div>
  );
}

// ---- EMPTY STATE ----
export function EmptyState({ icon = '📭', title, description }: { icon?: string; title: string; description?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <span className="text-5xl mb-4">{icon}</span>
      <h3 className="font-display text-lg font-semibold text-[var(--color-text)] mb-2">{title}</h3>
      {description && <p className="text-sm text-[var(--color-text-muted)] max-w-xs font-body">{description}</p>}
    </div>
  );
}
