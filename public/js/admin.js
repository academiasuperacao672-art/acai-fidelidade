let produtosCache = [];

document.addEventListener('DOMContentLoaded', async () => {
  const usuario = protegerPagina('admin');
  if (!usuario) return;

  document.getElementById('nomeUsuario').textContent = usuario.nome.split(' ')[0];
  document.getElementById('btnSair').addEventListener('click', encerrarSessao);

  configurarAbas();
  configurarBotoes();

  await Promise.all([
    carregarMetricas(),
    carregarClientes(),
    carregarProdutos(),
    carregarCupons(),
    carregarResgatesAdmin()
  ]);
});

function configurarAbas() {
  document.querySelectorAll('.aba-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.aba-btn').forEach(b => b.classList.remove('ativa'));
      document.querySelectorAll('.painel-aba').forEach(p => p.classList.remove('ativa'));
      btn.classList.add('ativa');
      document.getElementById(`aba-${btn.dataset.aba}`).classList.add('ativa');
      if (btn.dataset.aba === 'relatorios') carregarRelatorios();
    });
  });
}

function configurarBotoes() {
  document.getElementById('btnNovoProduto').addEventListener('click', () => abrirModalProduto());
  document.getElementById('btnSalvarProduto').addEventListener('click', salvarProduto);

  document.getElementById('btnNovoCupom').addEventListener('click', () => abrirModalCupom());
  document.getElementById('btnSalvarCupom').addEventListener('click', salvarCupom);

  document.getElementById('btnSalvarCliente').addEventListener('click', salvarCliente);

  document.getElementById('btnRegistrarCompra').addEventListener('click', registrarCompra);
}

function fecharModal(id) {
  document.getElementById(id).classList.remove('aberto');
}

/* ===================== METRICAS ===================== */
async function carregarMetricas() {
  try {
    const r = await apiFetch('/relatorios/dashboard');
    document.getElementById('mClientes').textContent = r.total_clientes;
    document.getElementById('mVendas').textContent = r.total_compras;
    document.getElementById('mFaturamento').textContent = `R$ ${Number(r.valor_total_vendas).toFixed(2)}`;
    document.getElementById('mPontos').textContent = r.total_pontos_distribuidos;
    document.getElementById('mResgates').textContent = r.total_resgates;
  } catch (err) {
    console.error(err);
  }
}

async function carregarRelatorios() {
  try {
    const r = await apiFetch('/relatorios/dashboard');
    const tbAtivos = document.getElementById('tabelaClientesAtivos');
    tbAtivos.innerHTML = r.clientes_mais_ativos.length ? r.clientes_mais_ativos.map(c => `
      <tr><td>${escapeHtml(c.nome)}</td><td>${c.total_compras}</td><td>R$ ${Number(c.total_gasto).toFixed(2)}</td></tr>
    `).join('') : '<tr><td colspan="3" class="texto-vazio">Sem dados ainda.</td></tr>';

    const tbCupons = document.getElementById('tabelaCuponsUsados');
    tbCupons.innerHTML = r.cupons_mais_usados.length ? r.cupons_mais_usados.map(c => `
      <tr><td>${escapeHtml(c.nome)}</td><td>${c.total_resgates}</td></tr>
    `).join('') : '<tr><td colspan="2" class="texto-vazio">Sem dados ainda.</td></tr>';
  } catch (err) {
    console.error(err);
  }
}

/* ===================== CLIENTES ===================== */
async function carregarClientes() {
  const tbody = document.getElementById('tabelaClientes');
  const select = document.getElementById('selectClienteCompra');
  try {
    const clientes = await apiFetch('/clientes');
    if (clientes.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="texto-vazio">Nenhum cliente cadastrado ainda.</td></tr>';
      select.innerHTML = '<option value="">Nenhum cliente disponível</option>';
      return;
    }
    tbody.innerHTML = clientes.map(c => `
      <tr>
        <td>${escapeHtml(c.nome)}</td>
        <td>${escapeHtml(c.email)}</td>
        <td>${c.pontos}</td>
        <td><span class="badge ${c.ativo ? 'badge-ativo' : 'badge-inativo'}">${c.ativo ? 'Ativo' : 'Inativo'}</span></td>
        <td>
          <button class="btn btn-secundario btn-pequeno" onclick="abrirModalCliente(${c.id}, '${escapeAtributo(c.nome)}', '${escapeAtributo(c.email)}')">Editar</button>
          <button class="btn btn-secundario btn-pequeno" onclick="alternarStatusCliente(${c.id})">${c.ativo ? 'Desativar' : 'Ativar'}</button>
          <button class="btn btn-perigo btn-pequeno" onclick="excluirCliente(${c.id})">Excluir</button>
        </td>
      </tr>
    `).join('');

    select.innerHTML = clientes.filter(c => c.ativo).map(c => `<option value="${c.id}">${escapeHtml(c.nome)} (${c.pontos} pts)</option>`).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="5" class="texto-vazio">${err.message}</td></tr>`;
  }
}

function abrirModalCliente(id, nome, email) {
  document.getElementById('clienteId').value = id;
  document.getElementById('clienteNome').value = nome;
  document.getElementById('clienteEmail').value = email;
  document.getElementById('clienteSenha').value = '';
  document.getElementById('erroModalCliente').style.display = 'none';
  document.getElementById('modalCliente').classList.add('aberto');
}

async function salvarCliente() {
  const id = document.getElementById('clienteId').value;
  const nome = document.getElementById('clienteNome').value.trim();
  const email = document.getElementById('clienteEmail').value.trim();
  const senha = document.getElementById('clienteSenha').value;
  const erro = document.getElementById('erroModalCliente');

  try {
    const corpo = { nome, email };
    if (senha) corpo.senha = senha;
    await apiFetch(`/clientes/${id}`, { method: 'PUT', body: JSON.stringify(corpo) });
    fecharModal('modalCliente');
    await carregarClientes();
  } catch (err) {
    erro.textContent = err.message;
    erro.style.display = 'block';
  }
}

async function alternarStatusCliente(id) {
  try {
    await apiFetch(`/clientes/${id}/status`, { method: 'PATCH' });
    await carregarClientes();
  } catch (err) {
    alert(err.message);
  }
}

async function excluirCliente(id) {
  if (!confirm('Tem certeza que deseja excluir este cliente? Esta ação não pode ser desfeita.')) return;
  try {
    await apiFetch(`/clientes/${id}`, { method: 'DELETE' });
    await carregarClientes();
    await carregarMetricas();
  } catch (err) {
    alert(err.message);
  }
}

/* ===================== PRODUTOS ===================== */
async function carregarProdutos() {
  const tbody = document.getElementById('tabelaProdutos');
  const select = document.getElementById('selectProdutoCompra');
  try {
    const produtos = await apiFetch('/produtos');
    produtosCache = produtos;

    if (produtos.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="texto-vazio">Nenhum produto cadastrado ainda.</td></tr>';
    } else {
      tbody.innerHTML = produtos.map(p => `
        <tr>
          <td>${escapeHtml(p.nome)}</td>
          <td>R$ ${Number(p.valor).toFixed(2)}</td>
          <td>${p.pontos_gerados} pts</td>
          <td><span class="badge ${p.ativo ? 'badge-ativo' : 'badge-inativo'}">${p.ativo ? 'Ativo' : 'Inativo'}</span></td>
          <td>
            <button class="btn btn-secundario btn-pequeno" onclick='abrirModalProduto(${JSON.stringify(p)})'>Editar</button>
            <button class="btn btn-perigo btn-pequeno" onclick="excluirProduto(${p.id})">Excluir</button>
          </td>
        </tr>
      `).join('');
    }

    select.innerHTML = '<option value="">Nenhum — calcular pontos pelo valor</option>' +
      produtos.filter(p => p.ativo).map(p => `<option value="${p.id}">${escapeHtml(p.nome)} — R$ ${Number(p.valor).toFixed(2)} (${p.pontos_gerados} pts)</option>`).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="5" class="texto-vazio">${err.message}</td></tr>`;
  }
}

function abrirModalProduto(produto) {
  document.getElementById('erroModalProduto').style.display = 'none';
  document.getElementById('tituloModalProduto').textContent = produto ? 'Editar produto' : 'Novo produto';
  document.getElementById('produtoId').value = produto ? produto.id : '';
  document.getElementById('produtoNome').value = produto ? produto.nome : '';
  document.getElementById('produtoValor').value = produto ? produto.valor : '';
  document.getElementById('produtoPontos').value = produto ? produto.pontos_gerados : '';
  document.getElementById('modalProduto').classList.add('aberto');
}

async function salvarProduto() {
  const id = document.getElementById('produtoId').value;
  const nome = document.getElementById('produtoNome').value.trim();
  const valor = document.getElementById('produtoValor').value;
  const pontos_gerados = document.getElementById('produtoPontos').value;
  const erro = document.getElementById('erroModalProduto');

  try {
    if (id) {
      await apiFetch(`/produtos/${id}`, { method: 'PUT', body: JSON.stringify({ nome, valor, pontos_gerados }) });
    } else {
      await apiFetch('/produtos', { method: 'POST', body: JSON.stringify({ nome, valor, pontos_gerados }) });
    }
    fecharModal('modalProduto');
    await carregarProdutos();
  } catch (err) {
    erro.textContent = err.message;
    erro.style.display = 'block';
  }
}

async function excluirProduto(id) {
  if (!confirm('Excluir este produto?')) return;
  try {
    await apiFetch(`/produtos/${id}`, { method: 'DELETE' });
    await carregarProdutos();
  } catch (err) {
    alert(err.message);
  }
}

/* ===================== COMPRAS ===================== */
async function registrarCompra() {
  const id_usuario = document.getElementById('selectClienteCompra').value;
  const id_produto = document.getElementById('selectProdutoCompra').value;
  const valorInformado = document.getElementById('valorCompra').value;
  const msgErro = document.getElementById('msgErroCompra');
  const msgOk = document.getElementById('msgOkCompra');
  msgErro.style.display = 'none';
  msgOk.style.display = 'none';

  try {
    if (!id_usuario) throw new Error('Selecione um cliente.');

    let valor_total = valorInformado;
    if (id_produto) {
      const produto = produtosCache.find(p => String(p.id) === String(id_produto));
      if (produto) valor_total = produto.valor;
    }
    if (!valor_total) throw new Error('Informe o valor da compra ou selecione um produto.');

    const corpo = { id_usuario, valor_total };
    if (id_produto) corpo.id_produto = id_produto;

    const resultado = await apiFetch('/compras', { method: 'POST', body: JSON.stringify(corpo) });

    msgOk.textContent = `Compra registrada! ${resultado.compra.pontos_gerados} pontos adicionados para ${resultado.usuario.nome}.`;
    msgOk.style.display = 'block';
    document.getElementById('valorCompra').value = '';
    document.getElementById('selectProdutoCompra').value = '';

    await Promise.all([carregarClientes(), carregarMetricas()]);
  } catch (err) {
    msgErro.textContent = err.message;
    msgErro.style.display = 'block';
  }
}

/* ===================== CUPONS ===================== */
async function carregarCupons() {
  const tbody = document.getElementById('tabelaCupons');
  try {
    const cupons = await apiFetch('/cupons/todos');
    if (cupons.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="texto-vazio">Nenhum cupom cadastrado ainda.</td></tr>';
      return;
    }
    tbody.innerHTML = cupons.map(c => `
      <tr>
        <td>${escapeHtml(c.nome)}</td>
        <td>${c.pontos_necessarios} pts</td>
        <td>${c.validade ? formatarData(c.validade) : '—'}</td>
        <td><span class="badge ${c.ativo ? 'badge-ativo' : 'badge-inativo'}">${c.ativo ? 'Ativo' : 'Inativo'}</span></td>
        <td>
          <button class="btn btn-secundario btn-pequeno" onclick='abrirModalCupom(${JSON.stringify(c)})'>Editar</button>
          <button class="btn btn-perigo btn-pequeno" onclick="excluirCupom(${c.id})">Excluir</button>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="5" class="texto-vazio">${err.message}</td></tr>`;
  }
}

function abrirModalCupom(cupom) {
  document.getElementById('erroModalCupom').style.display = 'none';
  document.getElementById('tituloModalCupom').textContent = cupom ? 'Editar cupom' : 'Novo cupom';
  document.getElementById('cupomId').value = cupom ? cupom.id : '';
  document.getElementById('cupomNome').value = cupom ? cupom.nome : '';
  document.getElementById('cupomDescricao').value = cupom && cupom.descricao ? cupom.descricao : '';
  document.getElementById('cupomPontos').value = cupom ? cupom.pontos_necessarios : '';
  document.getElementById('cupomValidade').value = cupom && cupom.validade ? cupom.validade.substring(0, 10) : '';
  document.getElementById('modalCupom').classList.add('aberto');
}

async function salvarCupom() {
  const id = document.getElementById('cupomId').value;
  const nome = document.getElementById('cupomNome').value.trim();
  const descricao = document.getElementById('cupomDescricao').value.trim();
  const pontos_necessarios = document.getElementById('cupomPontos').value;
  const validade = document.getElementById('cupomValidade').value || null;
  const erro = document.getElementById('erroModalCupom');

  try {
    const corpo = { nome, descricao, pontos_necessarios, validade };
    if (id) {
      await apiFetch(`/cupons/${id}`, { method: 'PUT', body: JSON.stringify(corpo) });
    } else {
      await apiFetch('/cupons', { method: 'POST', body: JSON.stringify(corpo) });
    }
    fecharModal('modalCupom');
    await carregarCupons();
  } catch (err) {
    erro.textContent = err.message;
    erro.style.display = 'block';
  }
}

async function excluirCupom(id) {
  if (!confirm('Excluir este cupom?')) return;
  try {
    await apiFetch(`/cupons/${id}`, { method: 'DELETE' });
    await carregarCupons();
  } catch (err) {
    alert(err.message);
  }
}

/* ===================== RESGATES (ADM) ===================== */
async function carregarResgatesAdmin() {
  const tbody = document.getElementById('tabelaResgatesAdmin');
  try {
    const resgates = await apiFetch('/resgates/todos');
    if (resgates.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" class="texto-vazio">Nenhum resgate realizado ainda.</td></tr>';
      return;
    }
    tbody.innerHTML = resgates.map(r => `
      <tr>
        <td>${formatarData(r.data)}</td>
        <td>${escapeHtml(r.cliente_nome)}</td>
        <td>${escapeHtml(r.cupom_nome)}</td>
        <td>${r.pontos_utilizados} pts</td>
      </tr>
    `).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="4" class="texto-vazio">${err.message}</td></tr>`;
  }
}

/* ===================== UTILITARIOS ===================== */
function formatarData(dataStr) {
  const d = new Date(dataStr);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function escapeHtml(texto) {
  const div = document.createElement('div');
  div.textContent = texto == null ? '' : texto;
  return div.innerHTML;
}

function escapeAtributo(texto) {
  return String(texto == null ? '' : texto).replace(/'/g, "\\'").replace(/"/g, '&quot;');
}
