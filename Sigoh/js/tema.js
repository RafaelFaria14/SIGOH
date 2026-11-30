(function () {
  const temaSalvo = localStorage.getItem('sigo_theme');
  const temaInicial = temaSalvo || 'light';
  document.documentElement.classList.toggle('light-mode', temaInicial === 'light');
  document.documentElement.classList.toggle('dark-mode', temaInicial === 'dark');
  if (!temaSalvo) localStorage.setItem('sigo_theme', 'light');
})();

document.addEventListener('DOMContentLoaded', () => {
  function atualizarBotao(botao, temaClaro) {
    const emojiEl = botao.querySelector('.theme-emoji');
    const labelEl = botao.querySelector('.theme-label');
    if (emojiEl && labelEl) {
      emojiEl.textContent = temaClaro ? '🌙' : '☀️';
      labelEl.textContent = temaClaro ? 'Modo Noturno' : 'Modo Claro';
    } else {
      botao.textContent = temaClaro ? '🌙 Modo Noturno' : '☀️ Modo Claro';
    }
  }

  function atualizarTema(temaClaro) {
    document.documentElement.classList.toggle('light-mode', temaClaro);
    document.documentElement.classList.toggle('dark-mode', !temaClaro);
    document.body.classList.toggle('light-mode', temaClaro);
    document.body.classList.toggle('dark-mode', !temaClaro);
    document.querySelectorAll('#toggle-tema, #themeToggle, .btn-tema, .theme-toggle-btn')
      .forEach(b => atualizarBotao(b, temaClaro));
    localStorage.setItem('sigo_theme', temaClaro ? 'light' : 'dark');
  }

  atualizarTema(localStorage.getItem('sigo_theme') !== 'dark');

  document.addEventListener('click', (event) => {
    const botao = event.target.closest('#toggle-tema, #themeToggle, .btn-tema, .theme-toggle-btn');
    if (!botao) return;
    event.preventDefault();
    atualizarTema(!document.documentElement.classList.contains('light-mode'));
  });
});

window.irPara = function (url) {
  const wrapper = document.querySelector('.page-wrapper') || document.body;
  wrapper.classList.add('page-fade-out');
  setTimeout(() => { window.location.href = url; }, 220);
};