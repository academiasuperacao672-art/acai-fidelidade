require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const pool = require('./src/config/db');

const authRoutes = require('./src/routes/authRoutes');
const userRoutes = require('./src/routes/userRoutes');
const productRoutes = require('./src/routes/productRoutes');
const purchaseRoutes = require('./src/routes/purchaseRoutes');
const couponRoutes = require('./src/routes/couponRoutes');
const redemptionRoutes = require('./src/routes/redemptionRoutes');
const reportRoutes = require('./src/routes/reportRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// Arquivos estaticos do frontend
app.use(express.static(path.join(__dirname, 'public')));

// Rotas da API (RF01 a RF08)
app.use('/api/auth', authRoutes);
app.use('/api/clientes', userRoutes);
app.use('/api/produtos', productRoutes);
app.use('/api/compras', purchaseRoutes);
app.use('/api/cupons', couponRoutes);
app.use('/api/resgates', redemptionRoutes);
app.use('/api/relatorios', reportRoutes);

// Verificacao de saude do servico (util para o Render)
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Fallback: qualquer rota nao-API devolve o index do frontend
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Tratamento de erros nao previstos
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ erro: 'Erro interno do servidor.' });
});

// =========================================================
// Preparacao automatica do banco de dados ao iniciar o servidor
// Cria as tabelas (se nao existirem) e um usuario administrador
// padrao caso nenhum admin ainda exista. Isso evita a necessidade
// de acessar um terminal/Shell manualmente (recurso pago no Render).
// =========================================================
async function prepararBancoDeDados() {
  try {
    const caminhoSchema = path.join(__dirname, 'database', 'schema.sql');
    const sqlSchema = fs.readFileSync(caminhoSchema, 'utf8');
    await pool.query(sqlSchema);
    console.log('Banco de dados verificado/criado com sucesso.');

    const existeAdmin = await pool.query(`SELECT id FROM usuarios WHERE tipo = 'admin' LIMIT 1`);
    if (existeAdmin.rows.length === 0) {
      const senhaHash = await bcrypt.hash('admin123', 10);
      await pool.query(
        `INSERT INTO usuarios (nome, email, senha_hash, tipo, pontos)
         VALUES ($1, $2, $3, 'admin', 0)`,
        ['Administrador', 'admin@acai.com', senhaHash]
      );
      console.log('Usuario administrador padrao criado: admin@acai.com / admin123');
      console.log('IMPORTANTE: troque essa senha assim que possivel.');
    }
  } catch (err) {
    console.error('Erro ao preparar o banco de dados:', err);
  }
}

const PORT = process.env.PORT || 3000;

prepararBancoDeDados().finally(() => {
  app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
  });
});
