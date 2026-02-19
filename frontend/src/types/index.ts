/**
 * 📝 TIPOS TYPESCRIPT
 * ====================
 * Define a estrutura de dados usada no sistema.
 * TypeScript = JavaScript com tipagem = menos bugs, mais segurança
 */

// Usuário do sistema (cliente ou admin)
export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: 'client' | 'admin';
  created_at?: string;
}

// Status possíveis de um pedido
export type OrderStatus = 'pending' | 'production' | 'finished' | 'delivered' | 'cancelled';

// Pedido
export interface Order {
  id: number;
  user_id: number;
  client_name?: string;
  client_email?: string;
  client_phone?: string;
  product: string;
  observations?: string;
  status: OrderStatus;
  delivery_date?: string;
  created_at: string;
  updated_at: string;
}

// Log de um pedido
export interface OrderLog {
  id: number;
  order_id: number;
  user_id?: number;
  user_name?: string;
  action: string;
  details?: string;
  created_at: string;
}

// Resposta da API de autenticação
export interface AuthResponse {
  token: string;
  user: User;
  message: string;
}

// Dados do dashboard
export interface DashboardData {
  stats: {
    total_orders: number;
    total_clients: number;
    by_status: { status: OrderStatus; count: number }[];
  };
  orders_by_month: { month: string; count: number }[];
  recent_orders: Order[];
}

// Estado do contexto de autenticação
export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, phone?: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

// Props do tema
export interface ThemeContextType {
  isDark: boolean;
  toggleTheme: () => void;
}
