const bcrypt = require('bcryptjs');
const pool = require('../config/db');

// Listar todos os clientes (ADM)
async function listarClientes(req, res) {
  try {
    const resultado = await pool.query(
      `SELECT id, nome, email, pontos, ativo, criado_em
       FROM usuarios WHERE tipo = 'cliente' ORDER BY criado_em DESC`
    );
    return res.json(resultado.rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao listar clientes.' });
  }
}

// Buscar cliente por id (ADM)
async function buscarCliente(req, res) {
  try {
    const { id } = req.params;
    const resultado = await pool.query(
      `SELECT id, nome, email, pontos, ativo, criado_em FROM usuarios WHERE id = $1 AND tipo = 'cliente'`,
      [id]
    );
    if (resultado.rows.length === 0) {
      return res.status(404).json({ erro: 'Cliente nao encontrado.' });
    }
    return res.json(resultado.rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao buscar cliente.' });
  }
}

// Editar cliente (ADM)
async function editarCliente(req, res) {
  try {
    const { id } = req.params;
    const { nome, email, senha } = req.body;

    const campos = [];
    const valores = [];
    let contador = 1;

    if (nome) { campos.push(`nome = $${contador++}`); valores.push(nome); }
    if (email) { campos.push(`email = $${contador++}`); valores.push(email.toLowerCase()); }
    if (senha) {
      const senhaHash = await bcrypt.hash(senha, 10);
      campos.push(`senha_hash = $${contador++}`);
      valores.push(senhaHash);
    }

    if (campos.length === 0) {
      return res.status(400).json({ erro: 'Nenhum campo para atualizar foi informado.' });
    }

    valores.push(id);
    const query = `UPDATE usuarios SET ${campos.join(', ')} WHERE id = $${contador} AND tipo = 'cliente'
                    RETURNING id, nome, email, pontos, ativo`;
    const resultado = await pool.query(query, valores);

    if (resultado.rows.length === 0) {
      return res.status(404).json({ erro: 'Cliente nao encontrado.' });
    }
    return res.json(resultado.rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao editar cliente.' });
  }
}

// Ativar/Desativar cliente (ADM)
async function alternarStatusCliente(req, res) {
  try {
    const { id } = req.params;
    const resultado = await pool.query(
      `UPDATE usuarios SET ativo = NOT ativo WHERE id = $1 AND tipo = 'cliente'
       RETURNING id, nome, email, ativo`,
      [id]
    );
    if (resultado.rows.length === 0) {
      return res.status(404).json({ erro: 'Cliente nao encontrado.' });
    }
    return res.json(resultado.rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao alterar status do cliente.' });
  }
}

// Excluir cliente (ADM)
async function excluirCliente(req, res) {
  try {
    const { id } = req.params;
    const resultado = await pool.query(
      `DELETE FROM usuarios WHERE id = $1 AND tipo = 'cliente' RETURNING id`,
      [id]
    );
    if (resultado.rows.length === 0) {
      return res.status(404).json({ erro: 'Cliente nao encontrado.' });
    }
    return res.json({ mensagem: 'Cliente excluido com sucesso.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao excluir cliente.' });
  }
}

module.exports = {
  listarClientes,
  buscarCliente,
  editarCliente,
  alternarStatusCliente,
  excluirCliente
};
