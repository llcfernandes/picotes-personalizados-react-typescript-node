/**
 * CLIENTE HTTP (Axios)
 * 
 * Centraliza todas as chamadas à API.
 * Vantagens:
 * - Adiciona automaticamente o token JWT em todas as requisições
 * - Redireciona para login se o token expirar (401)
 * - Um único lugar para configurar a URL base da API
 * 
 * Para trocar a URL da API: altere a variável VITE_API_URL no .env
 */

import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
})

// Interceptor de requisição: adiciona o token JWT no header
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Interceptor de resposta: trata erros globais
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Se o token expirou ou é inválido, faz logout
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api
