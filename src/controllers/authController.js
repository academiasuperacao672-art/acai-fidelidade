const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

// RF01 / RF02 - Cadastro e autenticacao de usuarios com perfis distintos
async function registrar(req, res) {
  try {
    const { nome, email, senha } = req.body;

    if (!nome || !email || !senha) {
      return res.status(400).json({ erro: 'Nome, email e senha sao obrigatorios.' });
    }
    if (senha.length < 6) {
      return res.status(400).json({ erro: 'A senha deve ter pelo menos 6 caracteres.' });
    }

    const existente = await pool.query('SELECT id FROM usuarios WHERE email = $1', [email.toLowerCase()]);
    if (existente.rows.length > 0) {
      return res.status(409).json({ erro: 'Ja existe um usuario cadastrado com este email.' });
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    const resultado = await pool.query(
      `INSERT INTO usuarios (nome, email, senha_hash, tipo, pontos)
       VALUES ($1, $2, $3, 'cliente', 0)
       RETURNING id, nome, email, tipo, pontos, criado_em`,
      [nome, email.toLowerCase(), senhaHash]
    );

    const usuario = resultado.rows[0];
    const token = gerarToken(usuario);

    return res.status(201).json({ usuario, token });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao registrar usuario.' });
  }
}

async function login(req, res) {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({ erro: 'Email e senha sao obrigatorios.' });
    }

    const resultado = await pool.query('SELECT * FROM usuarios WHERE email = $1', [email.toLowerCase()]);
    const usuario = resultado.rows[0];

    if (!usuario) {
      return res.status(401).json({ erro: 'Email ou senha invalidos.' });
    }
    if (!usuario.ativo) {
      return res.status(403).json({ erro: 'Usuario desativado. Entre em contato com o estabelecimento.' });
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senha_hash);
    if (!senhaValida) {
      return res.status(401).json({ erro: 'Email ou senha invalidos.' });
    }

    const token = gerarToken(usuario);
    delete usuario.senha_hash;

    return res.json({ usuario, token });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao autenticar usuario.' });
  }
}

async function perfil(req, res) {
  try {
    const resultado = await pool.query(
      'SELECT id, nome, email, tipo, pontos, ativo, criado_em FROM usuarios WHERE id = $1',
      [req.usuario.id]
    );
    if (resultado.rows.length === 0) {
      return res.status(404).json({ erro: 'Usuario nao encontrado.' });
    }
    return res.json(resultado.rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao buscar perfil.' });
  }
}

function gerarToken(usuario) {
  return jwt.sign(
    { id: usuario.id, nome: usuario.nome, email: usuario.email, tipo: usuario.tipo },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

module.exports = { registrar, login, perfil };
