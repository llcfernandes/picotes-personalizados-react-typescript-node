import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { LoadingSpinner } from "../components/ui/LoadingSpinner";

export const RegisterPage: React.FC = () => {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirm) { setError("Senhas nao conferem"); return; }
    if (form.password.length < 6) { setError("Senha deve ter ao menos 6 caracteres"); return; }
    setLoading(true);
    setError("");
    try {
      await register(form.name, form.email, form.password, form.phone);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.error || "Erro ao criar conta");
    } finally {
      setLoading(false);
    }
  };

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-gradient-to-br from-rose-50 to-pink-50 dark:from-gray-950 dark:to-gray-900">
      <div className="w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <div className="text-4xl mb-3">🌸</div>
          <h1 className="font-display text-3xl font-bold text-gradient">Crie sua conta</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">Acompanhe seus pedidos</p>
        </div>

        <div className="card-glass rounded-3xl p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              { label: "Nome completo", key: "name", type: "text", placeholder: "Seu nome" },
              { label: "Email", key: "email", type: "email", placeholder: "seu@email.com" },
              { label: "WhatsApp (opcional)", key: "phone", type: "tel", placeholder: "(11) 99999-9999" },
              { label: "Senha", key: "password", type: "password", placeholder: "Minimo 6 caracteres" },
              { label: "Confirmar senha", key: "confirm", type: "password", placeholder: "Repita a senha" },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{f.label}</label>
                <input type={f.type} value={(form as any)[f.key]} onChange={set(f.key)}
                  placeholder={f.placeholder} className="input-field"
                  required={f.key !== "phone"} />
              </div>
            ))}

            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm px-4 py-3 rounded-xl">
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
              {loading ? <LoadingSpinner size="sm" /> : null}
              {loading ? "Criando conta..." : "Criar conta"}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
            Ja tem conta?{" "}
            <Link to="/login" className="text-rose-500 hover:text-rose-600 font-medium">Entrar</Link>
          </p>
        </div>
      </div>
    </div>
  );
};
