const { Pool } = require('pg');

// Render fornece a variavel DATABASE_URL automaticamente quando o banco
// PostgreSQL e conectado ao Web Service. Em ambiente local, use o .env
const isProduction = process.env.NODE_ENV === 'production';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: isProduction ? { rejectUnauthorized: false } : false
});

pool.on('error', (err) => {
  console.error('Erro inesperado no pool do PostgreSQL:', err);
});

module.exports = pool;
