// Camada de comunicacao com a API - usada por todas as paginas
const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('acai_token');
}

function getUsuario() {
  const dados = localStorage.getItem('acai_usuario');
  return dados ? JSON.parse(dados) : null;
}

function salvarSessao(token, usuario) {
  localStorage.setItem('acai_token', token);
  localStorage.setItem('acai_usuario', JSON.stringify(usuario));
}

function encerrarSessao() {
  localStorage.removeItem('acai_token');
  localStorage.removeItem('acai_usuario');
  window.location.href = '/index.html';
}

async function apiFetch(caminho, opcoes = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(opcoes.headers || {})
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const resposta = await fetch(`${API_BASE}${caminho}`, { ...opcoes, headers });
  const dados = await resposta.json().catch(() => ({}));

  if (!resposta.ok) {
    throw new Error(dados.erro || 'Ocorreu um erro inesperado.');
  }
  return dados;
}

// Protege paginas que exigem login (e opcionalmente perfil especifico)
function protegerPagina(tipoExigido) {
  const usuario = getUsuario();
  if (!usuario || !getToken()) {
    window.location.href = '/index.html';
    return null;
  }
  if (tipoExigido && usuario.tipo !== tipoExigido) {
    window.location.href = usuario.tipo === 'admin' ? '/admin.html' : '/cliente.html';
    return null;
  }
  return usuario;
}
