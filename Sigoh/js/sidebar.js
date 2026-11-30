function renderSidebar() {
  const paginaAtual = (window.location.pathname.split("/").pop() || "").toLowerCase();
  const mapaAtivo = {
    "dashboard.html": "dashboard.html",
    "pacientes.html": "pacientes.html",
    "medicos.html": "medicos.html",
    "consultas.html": "consultas.html",
    "consultas-medico.html": "consultas.html",
    "exames.html": "exames.html",
    "examesmedico.html": "exames.html",
    "portal-paciente.html": "portal-paciente.html"
  };
  const arquivoAtivo = mapaAtivo[paginaAtual] || paginaAtual;

  const links = [
    { nome: "Dashboard", icone: "📊", arquivo: "dashboard.html" },
    { nome: "Pacientes", icone: "👥", arquivo: "pacientes.html" },
    { nome: "Médicos", icone: "🩺", arquivo: "medicos.html" },
    { nome: "Consultas", icone: "📅", arquivo: "consultas.html" },
    { nome: "Exames", icone: "📋", arquivo: "exames.html" },
    { nome: "Portal do Paciente", icone: "👤", arquivo: "portal-paciente.html" }
  ];

  const linksHTML = links.map(link => {
    const ativo = arquivoAtivo === link.arquivo.toLowerCase() ? "active" : "";
    return `
      <li class="${ativo}">
        <a href="./${link.arquivo}">
          <span class="menu-icon">${link.icone}</span>
          <span class="menu-text">${link.nome}</span>
        </a>
      </li>`;
  }).join("");

  const logoSVG = `
    <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="25" y="16" width="5.5" height="74" rx="2.7" class="sidebar-logo-accent"/>
      <path class="sidebar-logo-white" d="M30 84C28 78 28 66 35 54C37 50 36 42 33 34C31 31 29 27 24 33C21 37 17 38 18 31C19 25 24 23 27 22C31 21 35 24 37 30C39 36 39 44 38 50C43 42 41 32 38 28C42 27 46 31 46 35C45 42 41 52 38 58C40 68 39 76 37 84H30Z"/>
      <ellipse class="sidebar-logo-accent" cx="34" cy="20" rx="3.5" ry="5"/>
      <ellipse class="sidebar-logo-accent" cx="42" cy="24" rx="3.5" ry="4.5"/>
      <path d="M24 64L38 56M24 74L38 66" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round"/>
      <path class="sidebar-logo-white" d="M29 46C23 46 17 40 14 43C12 45 16 48 21 51C26 53 28 51 29 46Z"/>
      <path class="sidebar-logo-white" d="M27 60C21 60 15 54 12 57C10 59 14 62 19 65C24 67 26 65 27 60Z"/>
      <path class="sidebar-logo-white" d="M47 48H59V40H67V48H79V56H67V64H59V56H47V48Z"/>
      <path class="sidebar-logo-accent" d="M72 16L65 42C64 48 70 57 78 54C84 52 86 44 83 38L79 16H72Z"/>
      <path class="sidebar-logo-accent" d="M78 61C70 63 67 69 67 76L65 90H78C82 86 85 76 83 68C82 64 80 62 78 61Z"/>
      <path class="sidebar-logo-stroke" d="M75 22C92 27 103 42 103 58C103 76 90 90 77 94" stroke-width="7" stroke-linecap="round"/>
    </svg>`;

  const temaClaro = document.documentElement.classList.contains("light-mode");
  const emoji = temaClaro ? "🌙" : "☀️";
  const label = temaClaro ? "Modo Noturno" : "Modo Claro";

  const container = document.getElementById("sidebar-container");
  if (container) {
    container.innerHTML = `
      <aside class="sidebar">
        <div class="sidebar-header">
          <div class="brand-logo">${logoSVG}</div>
          <div class="sidebar-title-group">
            <h2>SIGOH</h2>
            <p>Ortopedia Hospitalar</p>
          </div>
        </div>
        <ul class="sidebar-menu">${linksHTML}</ul>
        <div class="sidebar-footer">
          <button id="themeToggle" class="theme-toggle-btn" type="button" aria-label="Alternar tema">
            <span class="theme-emoji">${emoji}</span>
            <span class="theme-label">${label}</span>
          </button>
          <a href="../Assets/index.html" class="btn-sair">
            <span class="menu-icon">↩</span>
            <span class="menu-text">Sair</span>
          </a>
        </div>
      </aside>`;
  }
}
document.addEventListener("DOMContentLoaded", renderSidebar);