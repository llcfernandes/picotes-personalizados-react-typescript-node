# 🎨 Guia de Personalização — Picotes Personalizados

> Tudo que você precisa saber para adaptar este sistema para outro cliente.

---

## 🏢 Nome e Identidade da Empresa

### 1. Nome da empresa
Busque por "Picotes Personalizados" em todos os arquivos e substitua.

Arquivos principais a alterar:
- `frontend/index.html` — título da aba do navegador
- `frontend/src/components/layout/Navbar.tsx` — logo/nome no menu
- `frontend/src/pages/LandingPage.tsx` — página inicial
- `backend/src/server.js` — mensagem de inicialização

### 2. Logo
Atualmente o sistema usa o emoji 🌸 como logo.

**Para usar uma imagem real:**
1. Coloque sua logo em `frontend/public/logo.png`
2. No `Navbar.tsx`, substitua:
   ```jsx
   <span className="text-2xl">🌸</span>
   ```
   Por:
   ```jsx
   <img src="/logo.png" alt="Logo" className="h-8 w-auto" />
   ```

### 3. Descrição
Em `frontend/index.html`, linha 6:
```html
<meta name="description" content="Sua nova descrição aqui" />
```

---

## 📱 WhatsApp

### Número centralizado
Abra `frontend/src/utils/whatsapp.ts`:
```typescript
export const WHATSAPP_NUMBER = "5511999999999";
// Formato: 55 (Brasil) + DDD + número, sem espaços ou +
```

**Ou via variável de ambiente** (recomendado para produção):
1. No arquivo `frontend/.env`:
   ```
   VITE_WHATSAPP_NUMBER=5511999999999
   ```

### Mensagem do WhatsApp
A mensagem automática está em `frontend/src/utils/whatsapp.ts`, função `generateWhatsAppLink`.

Edite o template conforme precisar:
```typescript
const message = [
  `*Nome da Empresa* 🌸`,
  ``,
  `Olá! Aqui estão os detalhes:`,
  // ...adicione ou remova linhas
].filter(Boolean).join("\n");
```

---

## 🎨 Cores e Tema Visual

### Paleta de cores
Em `frontend/src/styles/globals.css`:
```css
:root {
  --color-primary: #f43f5e;        /* Cor principal (rose-500) */
  --color-primary-light: #fda4af;  /* Tom claro */
  --color-primary-dark: #be123c;   /* Tom escuro */
  --color-accent: #ec4899;         /* Destaque (pink) */
  --color-bg: #fff5f7;             /* Fundo geral */
}
```

**Para mudar para azul (exemplo):**
```css
:root {
  --color-primary: #3b82f6;
  --color-primary-light: #93c5fd;
  --color-primary-dark: #1d4ed8;
  --color-accent: #6366f1;
  --color-bg: #f0f9ff;
}
```

### Tailwind CSS
Em `frontend/tailwind.config.js`, a paleta `rose` pode ser substituída ou estendida.

---

## 🔤 Fontes

Em `frontend/index.html`:
```html
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet">
```

E em `frontend/tailwind.config.js`:
```js
fontFamily: {
  display: ['Playfair Display', 'Georgia', 'serif'],  // Títulos
  body: ['DM Sans', 'system-ui', 'sans-serif'],        // Corpo
},
```

**Troque as fontes livremente** em [fonts.google.com](https://fonts.google.com/)

---

## 👩‍💼 Admin Padrão

Em `backend/src/database/init.js`:
```javascript
db.prepare(`INSERT INTO users (name, email, phone, password, role) VALUES (?, ?, ?, ?, ?)`)
  .run(
    'Roberta Geovanna',      // ← Mude o nome
    'roberta@picotes.com',   // ← Mude o email
    '11999999999',           // ← Mude o telefone
    hashedPassword,
    'admin'
  );
```

⚠️ **Importante:** Este admin só é criado se o banco estiver vazio. Se o banco já existe, delete `database.sqlite` e rode `npm run init-db` novamente.

---

## 📦 Produtos e Status

### Status dos pedidos
Em `frontend/src/utils/whatsapp.ts`:
```typescript
export const STATUS_LABELS: Record<string, string> = {
  pending: "Pendente",        // ← Mude o texto se quiser
  production: "Em Produção",
  finished: "Finalizado",
  delivered: "Entregue",
  cancelled: "Cancelado",
};
```

Para adicionar um novo status:
1. Adicione em `STATUS_LABELS` e `STATUS_COLORS` (frontend)
2. Adicione em `VALID_STATUSES` em `backend/src/routes/orders.js`
3. Atualize os dropdowns nos formulários

---

## 🔒 Segurança (Para Produção)

### JWT Secret
Em `backend/.env`, use uma string longa e aleatória:
```
JWT_SECRET=h7K#mN2@qP5vL8$jR3wA7xE9!cT4sY6u
```

Gere uma boa secret:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Duração do token
```
JWT_EXPIRES_IN=7d    # 7 dias (padrão)
# Opções: 1d, 12h, 30d
```

### CORS
Em produção, restrinja à URL real do frontend:
```
ALLOWED_ORIGIN=https://seudominio.com.br
```

---

## 📊 Expandindo o Sistema (Ideias)

O sistema foi construído para crescer. Algumas expansões possíveis:

1. **Upload de imagens** — Adicionar fotos aos pedidos (use Cloudinary)
2. **Notificações** — Email quando status muda (use Nodemailer)
3. **Financeiro** — Valor de cada pedido e controle de pagamentos
4. **Categorias** — Separar produtos por tipo
5. **Multi-empresa** — Suporte a múltiplas empresas no mesmo sistema

---

## 💡 Dicas de Manutenção

- **Backup do banco:** Copie o arquivo `backend/database.sqlite` regularmente
- **Logs:** Adicione `console.log` nos lugares que precisar debugar
- **Erros:** Todos os erros do backend são logados no console do servidor
- **Updates:** Atualize dependências com `npm audit` e `npm update`

---

Desenvolvido com cuidado para ser um produto real, reutilizável e escalável. 🌸
