const pool = require('../config/db');

async function listarProdutos(req, res) {
  try {
    const resultado = await pool.query('SELECT * FROM produtos ORDER BY nome ASC');
    return res.json(resultado.rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao listar produtos.' });
  }
}

async function criarProduto(req, res) {
  try {
    const { nome, valor, pontos_gerados } = req.body;
    if (!nome || valor === undefined || pontos_gerados === undefined) {
      return res.status(400).json({ erro: 'Nome, valor e pontos_gerados sao obrigatorios.' });
    }
    const resultado = await pool.query(
      `INSERT INTO produtos (nome, valor, pontos_gerados) VALUES ($1, $2, $3) RETURNING *`,
      [nome, valor, pontos_gerados]
    );
    return res.status(201).json(resultado.rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao criar produto.' });
  }
}

async function editarProduto(req, res) {
  try {
    const { id } = req.params;
    const { nome, valor, pontos_gerados, ativo } = req.body;

    const resultado = await pool.query(
      `UPDATE produtos SET
        nome = COALESCE($1, nome),
        valor = COALESCE($2, valor),
        pontos_gerados = COALESCE($3, pontos_gerados),
        ativo = COALESCE($4, ativo)
       WHERE id = $5 RETURNING *`,
      [nome, valor, pontos_gerados, ativo, id]
    );
    if (resultado.rows.length === 0) {
      return res.status(404).json({ erro: 'Produto nao encontrado.' });
    }
    return res.json(resultado.rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao editar produto.' });
  }
}

async function excluirProduto(req, res) {
  try {
    const { id } = req.params;
    const resultado = await pool.query('DELETE FROM produtos WHERE id = $1 RETURNING id', [id]);
    if (resultado.rows.length === 0) {
      return res.status(404).json({ erro: 'Produto nao encontrado.' });
    }
    return res.json({ mensagem: 'Produto excluido com sucesso.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao excluir produto.' });
  }
}

module.exports = { listarProdutos, criarProduto, editarProduto, excluirProduto };
