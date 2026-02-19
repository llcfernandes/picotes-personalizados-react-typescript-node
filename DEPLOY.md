# 🚀 Guia de Deploy

Deploy gratuito usando **Railway** (backend + banco) e **Vercel** (frontend).

---

## Opção 1: Railway (Full-Stack) — Recomendado para iniciantes

O Railway hospeda backend Node.js + SQLite de graça nos limites do plano hobby.

### Passo 1 — Prepare o projeto

Crie um repositório no GitHub com o projeto.

### Passo 2 — Deploy do Backend no Railway

1. Acesse [railway.app](https://railway.app) e crie uma conta
2. Clique em "New Project" → "Deploy from GitHub repo"
3. Selecione seu repositório
4. Clique em "Add Service" → selecione a pasta `backend`
5. Em "Settings" → "Build Command": `npm install`
6. Em "Settings" → "Start Command": `npm start`
7. Em "Variables", adicione:
   ```
   JWT_SECRET=sua-string-longa-aqui
   JWT_EXPIRES_IN=7d
   WHATSAPP_NUMBER=5511999998888
   FRONTEND_URL=https://seu-frontend.vercel.app
   DB_PATH=/data/picotes.db
   NODE_ENV=production
   ```
8. Em "Settings" → "Volumes", adicione um volume em `/data` para persistir o banco
9. Copie a URL gerada (ex: `https://picotes-backend.railway.app`)

### Passo 3 — Deploy do Frontend no Vercel

1. Acesse [vercel.com](https://vercel.com) e conecte com GitHub
2. Clique em "New Project" → selecione seu repositório
3. Em "Root Directory", selecione `frontend`
4. Em "Environment Variables", adicione:
   ```
   VITE_WHATSAPP_NUMBER=5511999998888
   VITE_API_URL=https://picotes-backend.railway.app
   ```
5. Clique em "Deploy"
6. Copie a URL do frontend (ex: `https://picotes.vercel.app`)

### Passo 4 — Conectar frontend ao backend

No arquivo `frontend/vite.config.ts`, para produção o proxy não funciona.
Altere o arquivo `frontend/src/lib/api.ts`:

```ts
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  // ...
});
```

Faça redeploy no Vercel após a mudança.

---

## Opção 2: Render (alternativa gratuita)

Similar ao Railway. Acesse [render.com](https://render.com):
- Crie um "Web Service" para o backend
- Crie um "Static Site" para o frontend (após `npm run build`, sirva a pasta `dist/`)

---

## 🔒 Checklist de segurança antes do deploy

- [ ] `JWT_SECRET` é uma string longa e aleatória (nunca use o exemplo do .env.example)
- [ ] Senha do admin padrão foi trocada no primeiro acesso
- [ ] `FRONTEND_URL` no backend está correta (evita CORS indevido)
- [ ] O arquivo `.env` não foi enviado ao GitHub (verifique o `.gitignore`)
- [ ] `NODE_ENV=production` está configurado

---

## 🔄 Como atualizar após mudanças

**Railway:** Push no GitHub → Railway re-deploy automático
**Vercel:** Push no GitHub → Vercel re-deploy automático

---

## 💾 Backup do banco de dados (SQLite)

O banco fica em um arquivo `.db`. Para fazer backup:

```bash
# Via Railway CLI
railway run cp /data/picotes.db ./backup_$(date +%Y%m%d).db
```

Ou configure um cron job para copiar o arquivo periodicamente.

---

## 🌐 Domínio personalizado

Tanto Railway quanto Vercel permitem adicionar domínio customizado:
1. Compre um domínio (Registro.br, Namecheap, Google Domains...)
2. Nas configurações do projeto, adicione o domínio
3. Configure os registros DNS conforme instruções da plataforma
