const pool = require('../config/db');

// RF06 - Cliente resgata recompensa conforme pontuacao
async function resgatarCupom(req, res) {
  const client = await pool.connect();
  try {
    const { id_cupom } = req.body;
    const id_usuario = req.usuario.id;

    if (!id_cupom) {
      return res.status(400).json({ erro: 'id_cupom e obrigatorio.' });
    }

    await client.query('BEGIN');

    const cupomResultado = await client.query(
      `SELECT * FROM cupons WHERE id = $1 AND ativo = true
       AND (validade IS NULL OR validade >= CURRENT_DATE)`,
      [id_cupom]
    );
    if (cupomResultado.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ erro: 'Cupom nao encontrado ou indisponivel.' });
    }
    const cupom = cupomResultado.rows[0];

    const usuarioResultado = await client.query(
      'SELECT pontos FROM usuarios WHERE id = $1 FOR UPDATE',
      [id_usuario]
    );
    const pontosAtuais = usuarioResultado.rows[0].pontos;

    if (pontosAtuais < cupom.pontos_necessarios) {
      await client.query('ROLLBACK');
      return res.status(400).json({ erro: 'Pontos insuficientes para resgatar este cupom.' });
    }

    await client.query(
      'UPDATE usuarios SET pontos = pontos - $1 WHERE id = $2',
      [cupom.pontos_necessarios, id_usuario]
    );

    const resgate = await client.query(
      `INSERT INTO resgates (id_usuario, id_cupom, pontos_utilizados)
       VALUES ($1, $2, $3) RETURNING *`,
      [id_usuario, id_cupom, cupom.pontos_necessarios]
    );

    await client.query('COMMIT');

    return res.status(201).json({
      mensagem: 'Cupom resgatado com sucesso!',
      resgate: resgate.rows[0],
      pontos_restantes: pontosAtuais - cupom.pontos_necessarios
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao resgatar cupom.' });
  } finally {
    client.release();
  }
}

async function meusResgates(req, res) {
  try {
    const resultado = await pool.query(
      `SELECT r.id, r.pontos_utilizados, r.data, c.nome AS cupom_nome, c.descricao
       FROM resgates r JOIN cupons c ON c.id = r.id_cupom
       WHERE r.id_usuario = $1 ORDER BY r.data DESC`,
      [req.usuario.id]
    );
    return res.json(resultado.rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao buscar resgates.' });
  }
}

// Controle de resgates realizados (ADM)
async function listarTodosResgates(req, res) {
  try {
    const resultado = await pool.query(
      `SELECT r.id, r.pontos_utilizados, r.data,
              u.nome AS cliente_nome, u.email AS cliente_email,
              c.nome AS cupom_nome
       FROM resgates r
       JOIN usuarios u ON u.id = r.id_usuario
       JOIN cupons c ON c.id = r.id_cupom
       ORDER BY r.data DESC`
    );
    return res.json(resultado.rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao listar resgates.' });
  }
}

module.exports = { resgatarCupom, meusResgates, listarTodosResgates };
