document.addEventListener('DOMContentLoaded', () => {
  const usuario = getUsuario();
  if (usuario && getToken()) {
    window.location.href = usuario.tipo === 'admin' ? '/admin.html' : '/cliente.html';
    return;
  }

  const form = document.getElementById('formLogin');
  const msgErro = document.getElementById('msgErro');
  const btn = document.getElementById('btnEntrar');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    msgErro.style.display = 'none';
    btn.textContent = 'Entrando...';
    btn.disabled = true;

    try {
      const email = document.getElementById('email').value.trim();
      const senha = document.getElementById('senha').value;

      const dados = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, senha })
      });

      salvarSessao(dados.token, dados.usuario);
      window.location.href = dados.usuario.tipo === 'admin' ? '/admin.html' : '/cliente.html';
    } catch (err) {
      msgErro.textContent = err.message;
      msgErro.style.display = 'block';
    } finally {
      btn.textContent = 'Entrar';
      btn.disabled = false;
    }
  });
});
