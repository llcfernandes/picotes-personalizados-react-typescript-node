import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { Navbar } from "./components/layout/Navbar";
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { ClientDashboard } from "./pages/client/ClientDashboard";
import { AdminDashboard } from "./pages/admin/AdminDashboard";
import { AdminOrders } from "./pages/admin/AdminOrders";
import { AdminUsers } from "./pages/admin/AdminUsers";
import { PageLoading } from "./components/ui/LoadingSpinner";

// Rota protegida: redireciona para login se nao autenticado
const PrivateRoute: React.FC<{ children: React.ReactNode; adminOnly?: boolean }> = ({ children, adminOnly }) => {
  const { user, isLoading } = useAuth();
  if (isLoading) return <PageLoading />;
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== "admin") return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
};

// Layout com navbar
const WithNav: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <>
    <Navbar />
    <main className="animate-fade-in">{children}</main>
  </>
);

function AppRoutes() {
  const { user, isLoading } = useAuth();
  if (isLoading) return <PageLoading />;

  return (
    <Routes>
      {/* Publicas */}
      <Route path="/" element={<WithNav><LandingPage /></WithNav>} />
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <WithNav><LoginPage /></WithNav>} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <WithNav><RegisterPage /></WithNav>} />

      {/* Cliente */}
      <Route path="/dashboard" element={
        <PrivateRoute>
          <WithNav>
            {user?.role === "admin" ? <Navigate to="/admin" /> : <ClientDashboard />}
          </WithNav>
        </PrivateRoute>
      } />

      {/* Admin */}
      <Route path="/admin" element={<PrivateRoute adminOnly><WithNav><AdminDashboard /></WithNav></PrivateRoute>} />
      <Route path="/admin/orders" element={<PrivateRoute adminOnly><WithNav><AdminOrders /></WithNav></PrivateRoute>} />
      <Route path="/admin/users" element={<PrivateRoute adminOnly><WithNav><AdminUsers /></WithNav></PrivateRoute>} />

      {/* 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
