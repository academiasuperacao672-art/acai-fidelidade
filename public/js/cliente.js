let cupomSelecionadoId = null;

document.addEventListener('DOMContentLoaded', async () => {
  const usuario = protegerPagina('cliente');
  if (!usuario) return;

  document.getElementById('nomeUsuario').textContent = usuario.nome.split(' ')[0];
  document.getElementById('btnSair').addEventListener('click', encerrarSessao);

  document.getElementById('btnCancelarResgate').addEventListener('click', fecharModal);
  document.getElementById('btnConfirmarResgate').addEventListener('click', confirmarResgate);

  await Promise.all([
    carregarPerfil(),
    carregarCupons(),
    carregarCompras(),
    carregarResgates()
  ]);
});

async function carregarPerfil() {
  try {
    const perfil = await apiFetch('/auth/perfil');
    document.getElementById('totalPontos').textContent = perfil.pontos;
    const usuarioLocal = getUsuario();
    usuarioLocal.pontos = perfil.pontos;
    localStorage.setItem('acai_usuario', JSON.stringify(usuarioLocal));
  } catch (err) {
    console.error(err);
  }
}

async function carregarCupons() {
  const lista = document.getElementById('listaCupons');
  try {
    const cupons = await apiFetch('/cupons');
    if (cupons.length === 0) {
      lista.innerHTML = '<div class="texto-vazio">Nenhum cupom disponível no momento.</div>';
      return;
    }
    lista.innerHTML = cupons.map(c => `
      <div class="cupom-cartao">
        <span class="cupom-selo">Cupom</span>
        <h3>${escapeHtml(c.nome)}</h3>
        ${c.descricao ? `<p>${escapeHtml(c.descricao)}</p>` : ''}
        <div class="flex-entre">
          <span class="cupom-pontos">${c.pontos_necessarios} pts</span>
          <button class="btn btn-dourado btn-pequeno" onclick="abrirModalResgate(${c.id}, '${escapeHtml(c.nome).replace(/'/g, "\\'")}', ${c.pontos_necessarios})">Resgatar</button>
        </div>
      </div>
    `).join('');
  } catch (err) {
    lista.innerHTML = `<div class="texto-vazio">${err.message}</div>`;
  }
}

async function carregarCompras() {
  const tbody = document.getElementById('tabelaCompras');
  try {
    const compras = await apiFetch('/compras/minhas');
    if (compras.length === 0) {
      tbody.innerHTML = '<tr><td colspan="3" class="texto-vazio">Nenhuma compra registrada ainda.</td></tr>';
      return;
    }
    tbody.innerHTML = compras.map(c => `
      <tr>
        <td>${formatarData(c.data)}</td>
        <td>R$ ${Number(c.valor_total).toFixed(2)}</td>
        <td>+${c.pontos_gerados} pts</td>
      </tr>
    `).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="3" class="texto-vazio">${err.message}</td></tr>`;
  }
}

async function carregarResgates() {
  const tbody = document.getElementById('tabelaResgates');
  try {
    const resgates = await apiFetch('/resgates/minhas');
    if (resgates.length === 0) {
      tbody.innerHTML = '<tr><td colspan="3" class="texto-vazio">Você ainda não resgatou nenhum cupom.</td></tr>';
      return;
    }
    tbody.innerHTML = resgates.map(r => `
      <tr>
        <td>${formatarData(r.data)}</td>
        <td>${escapeHtml(r.cupom_nome)}</td>
        <td>-${r.pontos_utilizados} pts</td>
      </tr>
    `).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="3" class="texto-vazio">${err.message}</td></tr>`;
  }
}

function abrirModalResgate(id, nome, pontos) {
  cupomSelecionadoId = id;
  document.getElementById('modalTitulo').textContent = `Resgatar "${nome}"`;
  document.getElementById('modalTexto').textContent = `Este resgate custará ${pontos} pontos. Deseja continuar?`;
  document.getElementById('modalErro').style.display = 'none';
  document.getElementById('modalResgate').classList.add('aberto');
}

function fecharModal() {
  document.getElementById('modalResgate').classList.remove('aberto');
  cupomSelecionadoId = null;
}

async function confirmarResgate() {
  const btn = document.getElementById('btnConfirmarResgate');
  const modalErro = document.getElementById('modalErro');
  btn.textContent = 'Resgatando...';
  btn.disabled = true;
  try {
    await apiFetch('/resgates', {
      method: 'POST',
      body: JSON.stringify({ id_cupom: cupomSelecionadoId })
    });
    fecharModal();
    await Promise.all([carregarPerfil(), carregarResgates()]);
  } catch (err) {
    modalErro.textContent = err.message;
    modalErro.style.display = 'block';
  } finally {
    btn.textContent = 'Confirmar resgate';
    btn.disabled = false;
  }
}

function formatarData(dataStr) {
  const d = new Date(dataStr);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function escapeHtml(texto) {
  const div = document.createElement('div');
  div.textContent = texto;
  return div.innerHTML;
}
