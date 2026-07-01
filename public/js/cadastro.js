document.addEventListener('DOMContentLoaded', () => {
  const usuario = getUsuario();
  if (usuario && getToken()) {
    window.location.href = usuario.tipo === 'admin' ? '/admin.html' : '/cliente.html';
    return;
  }

  const form = document.getElementById('formCadastro');
  const msgErro = document.getElementById('msgErro');
  const btn = document.getElementById('btnCadastrar');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    msgErro.style.display = 'none';
    btn.textContent = 'Criando conta...';
    btn.disabled = true;

    try {
      const nome = document.getElementById('nome').value.trim();
      const email = document.getElementById('email').value.trim();
      const senha = document.getElementById('senha').value;

      const dados = await apiFetch('/auth/registrar', {
        method: 'POST',
        body: JSON.stringify({ nome, email, senha })
      });

      salvarSessao(dados.token, dados.usuario);
      window.location.href = '/cliente.html';
    } catch (err) {
      msgErro.textContent = err.message;
      msgErro.style.display = 'block';
    } finally {
      btn.textContent = 'Criar conta';
      btn.disabled = false;
    }
  });
});
