/**
 * 📦 INICIALIZAÇÃO DO BANCO DE DADOS
 * ====================================
 * Este arquivo cria todas as tabelas do sistema.
 * Banco usado: SQLite (via better-sqlite3)
 *
 * Por que SQLite?
 * - É um arquivo único (.sqlite) - sem servidor separado
 * - Perfeito para projetos pequenos e médios
 * - Fácil de fazer backup (só copiar o arquivo)
 * - Funciona igual ao PostgreSQL para o que precisamos
 *
 * Para rodar: npm run init-db
 */

require('dotenv').config();
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');

// Caminho do arquivo do banco (configurável via .env)
const dbPath = process.env.DB_PATH || './database.sqlite';
const db = new Database(path.resolve(dbPath));

console.log('🚀 Inicializando banco de dados...');

// --------------------------------------------------
// PRAGMA: configurações de performance e integridade
// --------------------------------------------------
db.pragma('journal_mode = WAL');     // Melhor performance em escritas
db.pragma('foreign_keys = ON');       // Garante integridade dos relacionamentos

// --------------------------------------------------
// TABELA: users (usuários e admins)
// --------------------------------------------------
// Um usuário pode ser CLIENTE ou ADMIN
// role = 'client' | 'admin'
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT    NOT NULL,
    email       TEXT    NOT NULL UNIQUE,
    phone       TEXT,
    password    TEXT    NOT NULL,   -- NUNCA guardar senha pura! Sempre hash (bcrypt)
    role        TEXT    NOT NULL DEFAULT 'client',  -- 'client' ou 'admin'
    created_at  TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
    updated_at  TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
  )
`);

// --------------------------------------------------
// TABELA: orders (pedidos)
// --------------------------------------------------
db.exec(`
  CREATE TABLE IF NOT EXISTS orders (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         INTEGER NOT NULL,           -- quem fez o pedido
    product         TEXT    NOT NULL,           -- nome/descrição do produto
    observations    TEXT,                       -- observações especiais (opcional)
    status          TEXT    NOT NULL DEFAULT 'pending',
    -- Status possíveis:
    --   pending    = Pendente (recém criado)
    --   production = Em produção (sendo feito)
    --   finished   = Finalizado (pronto)
    --   delivered  = Entregue (concluído)
    --   cancelled  = Cancelado
    delivery_date   TEXT,                       -- data de entrega desejada (opcional)
    created_at      TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    updated_at      TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),

    -- Relacionamento: se o usuário for deletado, pedidos ficam (SET NULL)
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
  )
`);

// --------------------------------------------------
// TABELA: order_logs (histórico de mudanças)
// --------------------------------------------------
// Logs = registro de tudo que aconteceu com um pedido
// Por que usar? Para rastrear problemas e manter histórico
db.exec(`
  CREATE TABLE IF NOT EXISTS order_logs (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id    INTEGER NOT NULL,
    user_id     INTEGER,                -- quem fez a ação (admin ou cliente)
    action      TEXT    NOT NULL,       -- ex: "status_changed", "order_created"
    details     TEXT,                   -- JSON com detalhes da mudança
    created_at  TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),

    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
  )
`);

// --------------------------------------------------
// SEED: Criar admin padrão (Roberta Geovanna)
// --------------------------------------------------
// Seed = dados iniciais para o sistema funcionar
const adminExists = db.prepare(`SELECT id FROM users WHERE email = ?`).get('roberta@picotes.com');

if (!adminExists) {
  const hashedPassword = bcrypt.hashSync('admin123', 10);
  // bcrypt.hashSync: transforma a senha em um hash seguro
  // O "10" é o "salt rounds" - quanto mais alto, mais seguro (e mais lento)
  // 10 é o padrão recomendado para projetos reais

  db.prepare(`
    INSERT INTO users (name, email, phone, password, role)
    VALUES (?, ?, ?, ?, ?)
  `).run('Roberta Geovanna', 'roberta@picotes.com', '11999999999', hashedPassword, 'admin');

  console.log('✅ Admin criada: roberta@picotes.com / admin123');
  console.log('⚠️  MUDE A SENHA NO PRIMEIRO LOGIN!');
}

console.log('✅ Banco de dados inicializado com sucesso!');
console.log(`📁 Arquivo: ${path.resolve(dbPath)}`);

db.close();
