require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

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

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
