// Script opcional para popular o banco com um usuario ADM inicial
// Uso: node database/seed.js
require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../src/config/db');

async function seed() {
  try {
    const senhaHash = await bcrypt.hash('admin123', 10);

    const existente = await pool.query('SELECT id FROM usuarios WHERE email = $1', ['admin@acai.com']);

    if (existente.rows.length === 0) {
      await pool.query(
        `INSERT INTO usuarios (nome, email, senha_hash, tipo, pontos)
         VALUES ($1, $2, $3, 'admin', 0)`,
        ['Administrador', 'admin@acai.com', senhaHash]
      );
      console.log('Usuario administrador criado: admin@acai.com / admin123');
    } else {
      console.log('Usuario administrador ja existe.');
    }

    process.exit(0);
  } catch (err) {
    console.error('Erro ao popular banco:', err);
    process.exit(1);
  }
}

seed();
