const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'database.db');

let _db = null;

function getDb() {
  if (!_db) {
    _db = new sqlite3.Database(DB_PATH);
    _db.serialize(() => {
      _db.run('PRAGMA journal_mode = WAL');
      _db.run('PRAGMA foreign_keys = ON');
    });
  }
  return _db;
}

// Helper: run query synchronously via synchronous wrapper
// We use better-sqlite3 style via a sync wrapper built on top of Database.prototype
// Since sqlite3 is async, we wrap with a synchronous promise executor pattern
// Instead: create a thin sync interface using Node's internal synchronous mechanism

function dbRun(sql, params = []) {
  return new Promise((resolve, reject) => {
    getDb().run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

function dbGet(sql, params = []) {
  return new Promise((resolve, reject) => {
    getDb().get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

function dbAll(sql, params = []) {
  return new Promise((resolve, reject) => {
    getDb().all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

function dbExec(sql) {
  return new Promise((resolve, reject) => {
    getDb().exec(sql, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

async function initializeDatabase() {
  await dbExec(`
    CREATE TABLE IF NOT EXISTS unidades (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      numero TEXT NOT NULL UNIQUE,
      andar INTEGER,
      descricao TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      senha_hash TEXT NOT NULL,
      papel TEXT NOT NULL DEFAULT 'CONDOMINO',
      unidade_id INTEGER REFERENCES unidades(id) ON DELETE SET NULL,
      num_veiculos INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS garagens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      numero TEXT NOT NULL UNIQUE,
      tipo TEXT NOT NULL DEFAULT 'SORTEIO',
      usuario_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sorteios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      data DATETIME DEFAULT CURRENT_TIMESTAMP,
      resultado_json TEXT NOT NULL,
      realizado_por INTEGER REFERENCES usuarios(id)
    );

    CREATE TABLE IF NOT EXISTS utensilios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      quantidade INTEGER DEFAULT 1,
      estado TEXT NOT NULL DEFAULT 'DISPONIVEL',
      observacao TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS reservas_salao (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
      data_evento TEXT NOT NULL,
      horario_inicio TEXT NOT NULL,
      horario_fim TEXT NOT NULL,
      descricao TEXT,
      num_convidados INTEGER DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'PENDENTE',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS mensagens_chat (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
      mensagem TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Seed: Admin padrão
  const admin = await dbGet('SELECT id FROM usuarios WHERE email = ?', ['admin@condominio.com']);
  if (!admin) {
    const senha_hash = await bcrypt.hash('admin123', 10);
    await dbRun(
      'INSERT INTO usuarios (nome, email, senha_hash, papel, num_veiculos) VALUES (?, ?, ?, ?, ?)',
      ['Administrador', 'admin@condominio.com', senha_hash, 'ADMIN', 0]
    );
    console.log('✅ Admin criado: admin@condominio.com / admin123');
  }

  console.log('✅ Banco de dados inicializado em:', DB_PATH);
}

module.exports = { getDb, initializeDatabase, dbRun, dbGet, dbAll };
