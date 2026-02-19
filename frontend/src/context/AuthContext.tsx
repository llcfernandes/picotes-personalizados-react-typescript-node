// =============================================================
// src/context/AuthContext.tsx - Contexto de Autenticação
// =============================================================
// O React Context permite compartilhar dados entre componentes
// sem precisar passar props manualmente em cada nível.
// Aqui armazenamos: usuário logado, token, funções de login/logout
// =============================================================

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import api from '../lib/api';
import { Usuario, AuthContextType } from '../types';

// Cria o contexto com valor padrão undefined
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Provider: envolve a aplicação e fornece os dados de auth
export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true); // loading inicial para verificar token salvo

  // Na inicialização, verifica se há um token salvo no localStorage
  useEffect(() => {
    const tokenSalvo = localStorage.getItem('picotes_token');
    const usuarioSalvo = localStorage.getItem('picotes_usuario');

    if (tokenSalvo && usuarioSalvo) {
      try {
        setToken(tokenSalvo);
        setUsuario(JSON.parse(usuarioSalvo));
      } catch {
        // Token corrompido, limpa tudo
        localStorage.removeItem('picotes_token');
        localStorage.removeItem('picotes_usuario');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, senha: string) => {
    const response = await api.post('/auth/login', { email, senha });
    const { token: novoToken, usuario: novoUsuario } = response.data;

    // Salva no localStorage para persistir após recarregar a página
    localStorage.setItem('picotes_token', novoToken);
    localStorage.setItem('picotes_usuario', JSON.stringify(novoUsuario));

    setToken(novoToken);
    setUsuario(novoUsuario);
  };

  const logout = () => {
    localStorage.removeItem('picotes_token');
    localStorage.removeItem('picotes_usuario');
    setToken(null);
    setUsuario(null);
  };

  return (
    <AuthContext.Provider value={{ usuario, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook personalizado para usar o contexto facilmente
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return context;
}
