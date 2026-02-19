// =============================================================
// src/config/database.js
// =============================================================
// RESPONSABILIDADE: Criar e configurar o banco de dados SQLite.
// 
// POR QUE SQLITE?
// - Zero configuração: não precisa instalar nada separado
// - O banco inteiro é um único arquivo (.db)
// - Perfeito para sistemas pequenos e médios
// - Fácil de fazer backup (só copiar o arquivo)
// - Ideal para aprendizado e projetos iniciais
// =============================================================

const Database = require('better-sqlite3');
const path = require('path');
require('dotenv').config();

// Caminho do arquivo do banco, vindo das variáveis de ambiente
const DB_PATH = process.env.DB_PATH || './picotes.db';

// Cria/abre o banco de dados
// Se o arquivo não existe, o SQLite cria automaticamente!
const db = new Database(path.resolve(DB_PATH));

// Ativa o modo WAL (Write-Ahead Logging)
// Isso melhora a performance em operações concorrentes
db.pragma('journal_mode = WAL');

// =============================================================
// CRIAÇÃO DAS TABELAS
// =============================================================
// As tabelas são criadas com "IF NOT EXISTS", então você pode
// rodar este código várias vezes sem quebrar nada.
// =============================================================

function initializeDatabase() {
  // --- TABELA: usuarios ---
  // Armazena tanto clientes quanto administradores
  db.exec(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      senha_hash TEXT NOT NULL,         -- Nunca salvamos a senha real, só o hash
      telefone TEXT,
      role TEXT NOT NULL DEFAULT 'cliente', -- 'cliente' ou 'admin'
      ativo INTEGER NOT NULL DEFAULT 1, -- 1 = ativo, 0 = inativo (soft delete)
      criado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      atualizado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    )
  `);

  // --- TABELA: pedidos ---
  // Cada pedido pertence a um usuário (cliente_id)
  db.exec(`
    CREATE TABLE IF NOT EXISTS pedidos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cliente_id INTEGER NOT NULL,
      produto TEXT NOT NULL,             -- Ex: "Topo de bolo personalizado"
      descricao TEXT,                    -- Detalhes do que o cliente quer
      observacoes TEXT,                  -- Anotações internas do admin
      status TEXT NOT NULL DEFAULT 'pendente', 
      -- Status possíveis: 'pendente' | 'em_producao' | 'finalizado' | 'entregue' | 'cancelado'
      valor REAL,                        -- Valor em reais (opcional, combinado no WhatsApp)
      data_entrega TEXT,                 -- Data prevista de entrega (opcional)
      criado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      atualizado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (cliente_id) REFERENCES usuarios(id)
    )
  `);

  // --- TABELA: logs ---
  // Registra ações importantes no sistema para auditoria
  // POR QUE USAR LOGS?
  // - Saber quem fez o quê e quando
  // - Detectar problemas e erros
  // - Histórico de mudanças em pedidos
  db.exec(`
    CREATE TABLE IF NOT EXISTS logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER,               -- Quem fez a ação
      acao TEXT NOT NULL,               -- Ex: 'pedido_criado', 'status_alterado'
      entidade TEXT,                    -- Ex: 'pedido', 'usuario'
      entidade_id INTEGER,              -- ID do registro afetado
      detalhes TEXT,                    -- JSON com informações extras
      criado_em TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    )
  `);

  console.log('✅ Banco de dados inicializado com sucesso!');
  
  // Cria o admin padrão se não existir
  createDefaultAdmin();
}

// =============================================================
// ADMIN PADRÃO
// =============================================================
// Cria a Roberta Geovanna como admin inicial do sistema.
// Você pode adicionar mais admins depois pelo painel.
// =============================================================
function createDefaultAdmin() {
  const bcrypt = require('bcryptjs');
  
  const adminExistente = db.prepare('SELECT id FROM usuarios WHERE email = ?').get('roberta@picotes.com');
  
  if (!adminExistente) {
    // Hash da senha padrão. TROQUE ISSO no primeiro acesso!
    const senhaHash = bcrypt.hashSync('Picotes@2026', 10);
    
    db.prepare(`
      INSERT INTO usuarios (nome, email, senha_hash, role)
      VALUES (?, ?, ?, ?)
    `).run('Roberta Geovanna', 'roberta@picotes.com', senhaHash, 'admin');
    
    console.log('👩‍💼 Admin padrão criado:');
    console.log('   Email: roberta@picotes.com');
    console.log('   Senha: Picotes@2026');
    console.log('   ⚠️  ALTERE A SENHA NO PRIMEIRO ACESSO!');
  }
}

module.exports = { db, initializeDatabase };
