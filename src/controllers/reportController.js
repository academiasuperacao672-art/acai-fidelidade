const pool = require('../config/db');

// RF08 - Relatorios administrativos
async function dashboard(req, res) {
  try {
    const totalClientes = await pool.query(`SELECT COUNT(*)::int AS total FROM usuarios WHERE tipo = 'cliente'`);
    const totalPontosDistribuidos = await pool.query(`SELECT COALESCE(SUM(pontos_gerados),0)::int AS total FROM compras`);
    const totalCompras = await pool.query(`SELECT COUNT(*)::int AS total, COALESCE(SUM(valor_total),0)::float AS valor FROM compras`);
    const totalResgates = await pool.query(`SELECT COUNT(*)::int AS total FROM resgates`);

    const clientesMaisAtivos = await pool.query(`
      SELECT u.id, u.nome, u.email, COUNT(c.id)::int AS total_compras, COALESCE(SUM(c.valor_total),0)::float AS total_gasto
      FROM usuarios u
      LEFT JOIN compras c ON c.id_usuario = u.id
      WHERE u.tipo = 'cliente'
      GROUP BY u.id
      ORDER BY total_compras DESC
      LIMIT 5
    `);

    const cuponsMaisUsados = await pool.query(`
      SELECT cu.id, cu.nome, COUNT(r.id)::int AS total_resgates
      FROM cupons cu
      LEFT JOIN resgates r ON r.id_cupom = cu.id
      GROUP BY cu.id
      ORDER BY total_resgates DESC
      LIMIT 5
    `);

    return res.json({
      total_clientes: totalClientes.rows[0].total,
      total_pontos_distribuidos: totalPontosDistribuidos.rows[0].total,
      total_compras: totalCompras.rows[0].total,
      valor_total_vendas: totalCompras.rows[0].valor,
      total_resgates: totalResgates.rows[0].total,
      clientes_mais_ativos: clientesMaisAtivos.rows,
      cupons_mais_usados: cuponsMaisUsados.rows
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao gerar relatorio.' });
  }
}

module.exports = { dashboard };
