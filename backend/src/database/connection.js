/**
 * 🔌 CONEXÃO COM O BANCO DE DADOS
 *
 * Este módulo exporta a instância do banco (db).
 * Importamos este arquivo em qualquer lugar que precisarmos
 * ler ou escrever no banco.
 *
 * Por que um módulo separado?
 * - Uma única conexão compartilhada (eficiente)
 * - Fácil de trocar o banco no futuro (ex: PostgreSQL)
 * - Centraliza a configuração
 */

const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, '../../data');

// Garante que a pasta existe
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'picotes.db');

// Conecta ao banco (cria o arquivo se não existir)
const db = new Database(dbPath);

// WAL mode = melhor performance para múltiplas leituras simultâneas
db.pragma('journal_mode = WAL');

// Foreign keys: garante que relacionamentos são respeitados
db.pragma('foreign_keys = ON');

module.exports = db;
