/**
 * 🗃️ CONEXÃO COM O BANCO DE DADOS
 * =================================
 * Este arquivo cria e exporta a conexão com o SQLite.
 * Usando o padrão Singleton: uma única instância compartilhada.
 *
 * Por que Singleton?
 * - Evita abrir múltiplas conexões desnecessárias
 * - Mantém consistência dos dados
 */

const Database = require('better-sqlite3');
const path = require('path');

const dbPath = process.env.DB_PATH || './database.sqlite';

// Cria (ou abre) o banco de dados
const db = new Database(path.resolve(dbPath));

// Configurações de performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

module.exports = db;
