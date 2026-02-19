import React, { useState, useEffect } from "react";
import { Search, Trash2, Edit, Shield, User } from "lucide-react";
import { User as UserType } from "../../types";
import { adminAPI } from "../../services/api";
import { formatDate } from "../../utils/format";

export const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<UserType[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");

  const fetch = async () => {
    setLoading(true);
    try {
      const { data } = await adminAPI.users(roleFilter ? { role: roleFilter, search } : { search });
      setUsers(data.users);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, [roleFilter]);

  const handleDelete = async (id: number) => {
    if (!confirm("Excluir este usuario?")) return;
    await adminAPI.deleteUser(id);
    fetch();
  };

  const filtered = users.filter(u =>
    !search || u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-gray-800 dark:text-white">Clientes</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">{users.length} usuarios cadastrados</p>
      </div>

      <div className="flex gap-3 mb-6 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === "Enter" && fetch()}
            placeholder="Buscar cliente..." className="input-field pl-9" />
        </div>
        {["", "client", "admin"].map(r => (
          <button key={r} onClick={() => setRoleFilter(r)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              roleFilter === r ? "bg-rose-500 text-white" : "bg-rose-50 dark:bg-gray-800 text-rose-600 dark:text-gray-400"
            }`}>
            {r === "" ? "Todos" : r === "client" ? "Clientes" : "Admins"}
          </button>
        ))}
      </div>

      <div className="card-glass rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-rose-50/50 dark:bg-gray-800/50">
            <tr className="text-left text-xs text-gray-400 uppercase tracking-wide">
              <th className="px-5 py-4 font-medium">Usuario</th>
              <th className="px-5 py-4 font-medium hidden md:table-cell">WhatsApp</th>
              <th className="px-5 py-4 font-medium">Funcao</th>
              <th className="px-5 py-4 font-medium hidden sm:table-cell">Cadastro</th>
              <th className="px-5 py-4 font-medium">Acoes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rose-50 dark:divide-gray-800">
            {loading ? (
              <tr><td colSpan={5} className="text-center py-8 text-gray-400">Carregando...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-8 text-gray-400">Nenhum usuario encontrado</td></tr>
            ) : filtered.map(u => (
              <tr key={u.id} className="hover:bg-rose-50/30 dark:hover:bg-gray-800/30 transition-colors">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-rose-400 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800 dark:text-white">{u.name}</p>
                      <p className="text-xs text-gray-400">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4 hidden md:table-cell text-sm text-gray-500">{u.phone || "-"}</td>
                <td className="px-5 py-4">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                    u.role === "admin"
                      ? "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300"
                      : "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300"
                  }`}>
                    {u.role === "admin" ? <Shield size={10} /> : <User size={10} />}
                    {u.role === "admin" ? "Admin" : "Cliente"}
                  </span>
                </td>
                <td className="px-5 py-4 hidden sm:table-cell text-xs text-gray-400">{formatDate(u.created_at || "")}</td>
                <td className="px-5 py-4">
                  <button onClick={() => handleDelete(u.id)}
                    className="p-2 rounded-xl text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
