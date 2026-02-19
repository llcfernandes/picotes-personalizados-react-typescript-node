import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { LoadingSpinner } from '../ui/LoadingSpinner'

// Rota protegida: requer autenticação
export const ProtectedRoute = () => {
  const { isAuthenticated, isLoading } = useAuth()
  if (isLoading) return <LoadingSpinner fullScreen />
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />
}

// Rota exclusiva para admins
export const AdminRoute = () => {
  const { user, isAuthenticated, isLoading } = useAuth()
  if (isLoading) return <LoadingSpinner fullScreen />
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (user?.role !== 'admin') return <Navigate to="/meus-pedidos" replace />
  return <Outlet />
}
