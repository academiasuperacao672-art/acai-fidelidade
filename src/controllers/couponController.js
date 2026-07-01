const pool = require('../config/db');

// RF05 - Cadastro/gestao de cupons e brindes (ADM)
async function listarCupons(req, res) {
  try {
    const resultado = await pool.query(
      `SELECT * FROM cupons WHERE ativo = true AND (validade IS NULL OR validade >= CURRENT_DATE)
       ORDER BY pontos_necessarios ASC`
    );
    return res.json(resultado.rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao listar cupons.' });
  }
}

async function listarTodosCupons(req, res) {
  try {
    const resultado = await pool.query('SELECT * FROM cupons ORDER BY criado_em DESC');
    return res.json(resultado.rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao listar cupons.' });
  }
}

async function criarCupom(req, res) {
  try {
    const { nome, descricao, pontos_necessarios, validade } = req.body;
    if (!nome || pontos_necessarios === undefined) {
      return res.status(400).json({ erro: 'Nome e pontos_necessarios sao obrigatorios.' });
    }
    const resultado = await pool.query(
      `INSERT INTO cupons (nome, descricao, pontos_necessarios, validade)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [nome, descricao || null, pontos_necessarios, validade || null]
    );
    return res.status(201).json(resultado.rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao criar cupom.' });
  }
}

async function editarCupom(req, res) {
  try {
    const { id } = req.params;
    const { nome, descricao, pontos_necessarios, validade, ativo } = req.body;
    const resultado = await pool.query(
      `UPDATE cupons SET
        nome = COALESCE($1, nome),
        descricao = COALESCE($2, descricao),
        pontos_necessarios = COALESCE($3, pontos_necessarios),
        validade = COALESCE($4, validade),
        ativo = COALESCE($5, ativo)
       WHERE id = $6 RETURNING *`,
      [nome, descricao, pontos_necessarios, validade, ativo, id]
    );
    if (resultado.rows.length === 0) {
      return res.status(404).json({ erro: 'Cupom nao encontrado.' });
    }
    return res.json(resultado.rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao editar cupom.' });
  }
}

async function excluirCupom(req, res) {
  try {
    const { id } = req.params;
    const resultado = await pool.query('DELETE FROM cupons WHERE id = $1 RETURNING id', [id]);
    if (resultado.rows.length === 0) {
      return res.status(404).json({ erro: 'Cupom nao encontrado.' });
    }
    return res.json({ mensagem: 'Cupom excluido com sucesso.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao excluir cupom.' });
  }
}

module.exports = { listarCupons, listarTodosCupons, criarCupom, editarCupom, excluirCupom };
