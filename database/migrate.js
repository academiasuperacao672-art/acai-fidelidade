// Script para criar as tabelas do banco a partir do schema.sql
// Uso: node database/migrate.js  (ou npm run migrate)
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const pool = require('../src/config/db');

async function migrate() {
  try {
    const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await pool.query(sql);
    console.log('Migracao concluida com sucesso: tabelas criadas/atualizadas.');
    process.exit(0);
  } catch (err) {
    console.error('Erro ao migrar banco de dados:', err);
    process.exit(1);
  }
}

migrate();
