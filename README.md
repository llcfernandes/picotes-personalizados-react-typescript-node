# 🌸 Picotes Personalizados — Sistema de Gestão

> Sistema web completo para gestão de pedidos, clientes e administração de empresa de festas e personalizados.

---

## 📋 Sobre o Projeto

Sistema desenvolvido para a **Picotes Personalizados**, empresa que vende topos de bolo e itens personalizados para festas. O sistema substitui a organização manual via WhatsApp, oferecendo:

- **Site institucional** para apresentação da empresa
- **Área do cliente** para acompanhar pedidos
- **Painel administrativo completo** com dashboard, gestão de pedidos e clientes
- **Integração com WhatsApp** para comunicação formatada

---

## 🧱 Stack Tecnológica

| Parte | Tecnologia |
|-------|-----------|
| Frontend | React 18 + Vite + TypeScript |
| Estilização | Tailwind CSS + CSS customizado |
| Backend | Node.js + Express |
| Banco de dados | SQLite (via better-sqlite3) |
| Autenticação | JWT + bcryptjs |
| Gráficos | Recharts |
| Ícones | Lucide React |

---

## 🗂️ Estrutura de Pastas

```
picotes-personalizados/
├── frontend/                    # Aplicação React
│   ├── src/
│   │   ├── components/          # Componentes reutilizáveis
│   │   │   ├── ui/             # Componentes genéricos (botões, badges, skeletons)
│   │   │   ├── layout/         # Navbar, Footer
│   │   │   ├── admin/          # Componentes específicos do admin
│   │   │   └── client/         # Componentes específicos do cliente
│   │   ├── pages/              # Páginas da aplicação
│   │   │   ├── admin/          # Páginas administrativas
│   │   │   └── client/         # Páginas do cliente
│   │   ├── contexts/           # React Context (Auth, Theme)
│   │   ├── services/           # Chamadas à API (api.ts)
│   │   ├── types/              # Tipos TypeScript
│   │   └── utils/              # Funções auxiliares
│   └── ...
│
└── backend/                     # API Node.js
    └── src/
        ├── database/           # Conexão e inicialização do SQLite
        ├── routes/             # Rotas da API (auth, orders, admin)
        ├── middleware/         # Autenticação JWT
        └── server.js           # Ponto de entrada
```

---

## 🚀 Como Rodar Localmente

### Pré-requisitos
- Node.js 18+ instalado
- npm ou yarn

### 1. Clone o projeto
```bash
git clone <url-do-repositorio>
cd picotes-personalizados
```

### 2. Configure o Backend

```bash
cd backend
npm install
cp .env.example .env
# Edite o .env com suas configurações
npm run init-db    # Cria o banco de dados
npm run dev        # Inicia o servidor
```

O backend estará em: `http://localhost:3001`

### 3. Configure o Frontend

```bash
cd frontend
npm install
npm run dev        # Inicia o React
```

O frontend estará em: `http://localhost:5173`

### 4. Primeiro acesso

Login admin padrão:
- **Email:** roberta@picotes.com
- **Senha:** admin123

⚠️ **Troque a senha imediatamente após o primeiro login!**

---

## 🔐 Como Funciona a Autenticação

O sistema usa **JWT (JSON Web Token)**:

1. Usuário faz login com email e senha
2. O servidor verifica a senha (hash bcrypt) e gera um token JWT
3. O token é salvo no `localStorage` do navegador
4. Cada requisição protegida envia o token no header `Authorization: Bearer <token>`
5. O middleware valida o token antes de permitir acesso

**Onde está isso no código:**
- Token gerado: `backend/src/routes/auth.js`
- Token validado: `backend/src/middleware/auth.js`
- Token enviado: `frontend/src/services/api.ts` (interceptor do axios)

---

## 📦 Banco de Dados

O sistema usa **SQLite** — um banco de dados que é apenas um arquivo `.sqlite`. Perfeito para projetos pequenos e médios.

### Tabelas

```
users          — Usuários (clientes e admins)
orders         — Pedidos
order_logs     — Histórico de mudanças nos pedidos
```

### Como ver os dados
Use o [DB Browser for SQLite](https://sqlitebrowser.org/) para visualizar `database.sqlite` como uma planilha.

---

## ☁️ Deploy (Hospedagem)

### Opção recomendada: Railway.app (gratuito para iniciar)

**Backend:**
1. Crie conta em railway.app
2. "New Project" → "Deploy from GitHub repo"
3. Selecione a pasta `backend`
4. Adicione as variáveis de ambiente do `.env`
5. Railway detecta automaticamente e faz o deploy

**Frontend:**
1. Na mesma conta, "New Service" → "GitHub repo"
2. Selecione a pasta `frontend`
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Adicione `VITE_API_URL=https://sua-api.railway.app`

**Alternativas gratuitas:**
- **Vercel** (frontend) + **Railway** (backend) — melhor custo-benefício
- **Render.com** — backend e frontend no mesmo lugar
- **Fly.io** — mais controle, curva de aprendizado maior

---

## 📄 Arquivos Importantes

| Arquivo | Descrição |
|---------|-----------|
| `backend/.env.example` | Variáveis de ambiente (template) |
| `backend/src/database/init.js` | Cria o banco e dados iniciais |
| `frontend/src/utils/whatsapp.ts` | Configuração do WhatsApp |
| `CUSTOMIZATION.md` | Guia completo de personalização |

---

## 🎯 Para Adaptar para Outro Cliente

Veja o arquivo `CUSTOMIZATION.md` para instruções detalhadas.

---

Desenvolvido com 🌸 para Picotes Personalizados
