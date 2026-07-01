const pool = require('../config/db');

// RF03 - Registrar compra e gerar pontos automaticamente
async function registrarCompra(req, res) {
  const client = await pool.connect();
  try {
    const { id_usuario, valor_total, id_produto } = req.body;

    if (!id_usuario || !valor_total) {
      return res.status(400).json({ erro: 'id_usuario e valor_total sao obrigatorios.' });
    }

    await client.query('BEGIN');

    let pontosGerados;

    if (id_produto) {
      const produto = await client.query('SELECT pontos_gerados FROM produtos WHERE id = $1', [id_produto]);
      if (produto.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({ erro: 'Produto nao encontrado.' });
      }
      pontosGerados = produto.rows[0].pontos_gerados;
    } else {
      // Regra padrao: R$1 = 1 ponto (configuravel via REAIS_POR_PONTO)
      const reaisPorPonto = Number(process.env.REAIS_POR_PONTO) || 1;
      pontosGerados = Math.floor(Number(valor_total) / reaisPorPonto);
    }

    const compra = await client.query(
      `INSERT INTO compras (id_usuario, valor_total, pontos_gerados)
       VALUES ($1, $2, $3) RETURNING *`,
      [id_usuario, valor_total, pontosGerados]
    );

    const usuarioAtualizado = await client.query(
      `UPDATE usuarios SET pontos = pontos + $1 WHERE id = $2
       RETURNING id, nome, email, pontos`,
      [pontosGerados, id_usuario]
    );

    await client.query('COMMIT');

    return res.status(201).json({
      compra: compra.rows[0],
      usuario: usuarioAtualizado.rows[0]
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao registrar compra.' });
  } finally {
    client.release();
  }
}

// RF07 - historico de compras do cliente autenticado
async function minhasCompras(req, res) {
  try {
    const resultado = await pool.query(
      'SELECT * FROM compras WHERE id_usuario = $1 ORDER BY data DESC',
      [req.usuario.id]
    );
    return res.json(resultado.rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao buscar historico de compras.' });
  }
}

// Historico de compras de um cliente especifico (ADM)
async function comprasPorUsuario(req, res) {
  try {
    const { id } = req.params;
    const resultado = await pool.query(
      'SELECT * FROM compras WHERE id_usuario = $1 ORDER BY data DESC',
      [id]
    );
    return res.json(resultado.rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao buscar compras do cliente.' });
  }
}

module.exports = { registrarCompra, minhasCompras, comprasPorUsuario };
