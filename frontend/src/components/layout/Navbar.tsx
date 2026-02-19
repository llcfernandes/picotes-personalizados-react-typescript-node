import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { LogOut, LayoutDashboard, Package, Users, Menu, X, ChevronRight } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { ThemeToggle } from "../ui/ThemeToggle";

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const adminLinks = [
    { to: "/admin", icon: <LayoutDashboard size={18} />, label: "Dashboard" },
    { to: "/admin/orders", icon: <Package size={18} />, label: "Pedidos" },
    { to: "/admin/users", icon: <Users size={18} />, label: "Clientes" },
  ];

  const clientLinks = [
    { to: "/dashboard", icon: <LayoutDashboard size={18} />, label: "Meus Pedidos" },
  ];

  const links = user?.role === "admin" ? adminLinks : clientLinks;

  return (
    <nav className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-rose-100 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl">🌸</span>
            <div>
              <p className="font-display font-bold text-rose-600 dark:text-rose-400 leading-tight text-sm">
                Picotes
              </p>
              <p className="text-[10px] text-rose-400 dark:text-rose-500 leading-tight tracking-wide">
                PERSONALIZADOS
              </p>
            </div>
          </Link>

          {/* Desktop Links */}
          {user && (
            <div className="hidden md:flex items-center gap-1">
              {links.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200
                    ${location.pathname === link.to
                      ? "bg-rose-50 text-rose-600 dark:bg-rose-900/30 dark:text-rose-300"
                      : "text-gray-600 hover:text-rose-500 hover:bg-rose-50 dark:text-gray-400 dark:hover:text-rose-300 dark:hover:bg-rose-900/20"
                    }`}
                >
                  {link.icon}
                  {link.label}
                </Link>
              ))}
            </div>
          )}

          {/* Right Section */}
          <div className="flex items-center gap-2">
            <ThemeToggle />

            {user ? (
              <>
                <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-gray-800">
                  <div className="w-7 h-7 rounded-full bg-rose-400 flex items-center justify-center text-white text-xs font-bold">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm text-rose-700 dark:text-rose-300 font-medium">
                    {user.name.split(" ")[0]}
                  </span>
                  {user.role === "admin" && (
                    <span className="text-[10px] bg-rose-200 dark:bg-rose-800 text-rose-700 dark:text-rose-200 px-1.5 py-0.5 rounded-full font-bold">
                      ADMIN
                    </span>
                  )}
                </div>
                <button onClick={handleLogout} className="btn-secondary px-3 py-2 text-sm hidden md:flex items-center gap-1">
                  <LogOut size={15} />
                  Sair
                </button>
                <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 rounded-xl text-rose-500">
                  {mobileOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="btn-secondary px-4 py-2 text-sm">Entrar</Link>
                <Link to="/register" className="btn-primary px-4 py-2 text-sm">Cadastrar</Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && user && (
          <div className="md:hidden py-3 space-y-1 border-t border-rose-100 dark:border-gray-800 animate-slide-up">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium text-gray-600 hover:bg-rose-50 hover:text-rose-600 dark:text-gray-400 dark:hover:bg-rose-900/20 dark:hover:text-rose-300"
              >
                <span className="flex items-center gap-2">{link.icon}{link.label}</span>
                <ChevronRight size={16} />
              </Link>
            ))}
            <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-3 rounded-xl text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">
              <LogOut size={18} />Sair
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};
