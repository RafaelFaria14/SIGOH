/* === SIGOH_AVISOS_START === */
// Avisos no canto da tela e janela de confirmacao no mesmo padrao
// do Acesso Medico. Substituem o alert() e o confirm() do navegador
// (a janela "Esta página diz"). Os estilos vêm junto, no sigohEstilos().

function sigohEscapar(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    })[c]);
}

// Coloca os estilos da janela e dos avisos na página (uma vez só)
function sigohEstilos() {
    if (document.getElementById("sigoh-avisos-css")) return;
    const estilo = document.createElement("style");
    estilo.id = "sigoh-avisos-css";
    estilo.textContent = `
        @keyframes sigohModalIn { from { opacity: 0; transform: translateY(10px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
        @keyframes sigohToastIn { from { opacity: 0; transform: translateX(24px); } to { opacity: 1; transform: translateX(0); } }
        .sigoh-modal { position: fixed; inset: 0; z-index: 11000; display: flex; align-items: center; justify-content: center; padding: 20px; overflow-y: auto; background: rgba(6, 15, 28, 0.72); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); }
        html.light-mode .sigoh-modal { background: rgba(15, 23, 42, 0.45); }
        .sigoh-modal__conteudo { width: 100%; max-width: 460px; max-height: 90vh; overflow-y: auto; padding: 28px; background: var(--bg-card-hover); color: var(--text-main); border: 1px solid var(--border-card); border-radius: 22px; box-shadow: var(--shadow-hover); animation: sigohModalIn 0.2s ease; font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; }
        .sigoh-modal__cabecalho { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 22px; padding-bottom: 14px; border-bottom: 1px solid var(--border-card); }
        .sigoh-modal__badge { display: inline-block; padding: 4px 10px; border-radius: 999px; background: rgba(56, 189, 248, 0.14); color: var(--accent); font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px; }
        .sigoh-modal__badge--perigo { background: rgba(239, 68, 68, 0.16); color: var(--color-danger); }
        .sigoh-modal__cabecalho h2 { margin: 0; font-size: 1.3rem; font-weight: 800; color: var(--text-main); }
        .sigoh-modal__fechar { width: 34px; height: 34px; flex-shrink: 0; border-radius: 50%; border: 1px solid var(--border-card); background: var(--input-bg); color: var(--text-main); font-size: 1.25rem; line-height: 1; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; transition: all 0.2s ease; }
        .sigoh-modal__fechar:hover { border-color: var(--accent); color: var(--accent); }
        .sigoh-modal__mensagem { margin: 0; font-size: 0.94rem; color: var(--text-main); line-height: 1.55; }
        .sigoh-modal__detalhes { margin-top: 14px; padding: 14px 16px; border-radius: 12px; background: var(--input-bg); border: 1px solid var(--border-card); font-size: 0.85rem; color: var(--text-sub); display: flex; flex-direction: column; gap: 6px; }
        .sigoh-modal__detalhes strong { color: var(--text-main); }
        .sigoh-modal__botoes { display: flex; justify-content: flex-end; gap: 10px; flex-wrap: wrap; margin-top: 22px; }
        .sigoh-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; border: 1px solid transparent; border-radius: 10px; padding: 9px 16px; cursor: pointer; font-family: inherit; font-weight: 700; font-size: 0.82rem; transition: all 0.2s ease; white-space: nowrap; }
        .sigoh-btn:hover { transform: translateY(-2px); }
        .sigoh-btn--azul { background: #0284c7; border-color: #0284c7; color: #ffffff; box-shadow: 0 6px 16px rgba(2, 132, 199, 0.26); }
        .sigoh-btn--azul:hover { background: #0369a1; border-color: #0369a1; }
        .sigoh-btn--secundario { background: rgba(56, 189, 248, 0.1); border: 1px solid var(--border-card); color: var(--text-main); }
        .sigoh-btn--secundario:hover { border-color: var(--accent); color: var(--accent); background: rgba(56, 189, 248, 0.16); }
        .sigoh-btn--perigo { background: rgba(239, 68, 68, 0.14); border: 1px solid rgba(239, 68, 68, 0.34); color: var(--color-danger); }
        .sigoh-btn--perigo:hover { background: #dc2626; border-color: #dc2626; color: #ffffff; }
        .sigoh-toast-container { position: fixed; top: 24px; right: 24px; z-index: 12000; display: flex; flex-direction: column; gap: 10px; pointer-events: none; }
        .sigoh-toast { display: flex; align-items: center; gap: 12px; min-width: 280px; max-width: 400px; padding: 14px 18px; border-radius: 14px; background: var(--bg-card-hover); border: 1px solid var(--border-card); color: var(--text-main); font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; font-size: 0.88rem; font-weight: 600; box-shadow: var(--shadow-hover); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); pointer-events: auto; animation: sigohToastIn 0.25s ease forwards; }
        .sigoh-toast--sucesso { border-left: 4px solid #10b981; }
        .sigoh-toast--aviso { border-left: 4px solid #f59e0b; }
        .sigoh-toast--erro { border-left: 4px solid #ef4444; }
        .sigoh-toast__icone { width: 26px; height: 26px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 0.85rem; flex-shrink: 0; }
        .sigoh-toast--sucesso .sigoh-toast__icone { background: rgba(16, 185, 129, 0.16); color: #10b981; }
        .sigoh-toast--aviso .sigoh-toast__icone { background: rgba(245, 158, 11, 0.16); color: #f59e0b; }
        .sigoh-toast--erro .sigoh-toast__icone { background: rgba(239, 68, 68, 0.16); color: #ef4444; }
        .sigoh-toast.saindo { opacity: 0; transform: translateX(24px); transition: all 0.25s ease; }
        @media (max-width: 700px) { .sigoh-modal__conteudo { padding: 20px; } .sigoh-toast-container { left: 16px; right: 16px; top: 16px; } .sigoh-toast { min-width: auto; } }
    `;
    document.head.appendChild(estilo);
}

// Mostra um aviso no canto da tela. tipo: "sucesso", "aviso" ou "erro"
function sigohToast(mensagem, tipo = "sucesso") {
    sigohEstilos();
    let container = document.getElementById("sigoh-toast-container");

    if (!container) {
        container = document.createElement("div");
        container.id = "sigoh-toast-container";
        container.className = "sigoh-toast-container";
        container.setAttribute("aria-live", "polite");
        document.body.appendChild(container);
    }

    const icones = { sucesso: "✓", aviso: "!", erro: "✕" };
    const toast = document.createElement("div");
    toast.className = "sigoh-toast sigoh-toast--" + tipo;
    toast.innerHTML =
        '<span class="sigoh-toast__icone">' + (icones[tipo] || icones.sucesso) + "</span>" +
        "<span>" + sigohEscapar(mensagem) + "</span>";
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add("saindo");
        setTimeout(() => toast.remove(), 260);
    }, 3200);
}

// Usado no lugar do alert(): sucesso fica verde, erro vermelho e o resto amarelo
function sigohAviso(mensagem) {
    const texto = String(mensagem ?? "");
    let tipo = "aviso";
    if (/sucesso|registrad/i.test(texto)) tipo = "sucesso";
    else if (/não foi possível|erro/i.test(texto)) tipo = "erro";
    sigohToast(texto, tipo);
}

// Usado no lugar do confirm(). Devolve uma Promise: true = confirmou, false = cancelou.
// opcoes: badge, titulo, texto, detalhes ([rotulo, valor]), botao, perigo
function sigohConfirmar(opcoes = {}, mensagem = "") {
    const perigo = opcoes.perigo ?? true;
    const texto = opcoes.texto || (opcoes.titulo ? mensagem : "");
    const detalhes = (opcoes.detalhes || [])
        .map(([rotulo, valor]) => "<div>" + sigohEscapar(rotulo) + ": <strong>" + sigohEscapar(valor) + "</strong></div>")
        .join("");

    sigohEstilos();

    return new Promise(resolver => {
        const fundo = document.createElement("div");
        fundo.className = "sigoh-modal";
        fundo.setAttribute("role", "dialog");
        fundo.setAttribute("aria-modal", "true");
        fundo.innerHTML =
            '<div class="sigoh-modal__conteudo">' +
                '<div class="sigoh-modal__cabecalho">' +
                    "<div>" +
                        '<span class="sigoh-modal__badge' + (perigo ? " sigoh-modal__badge--perigo" : "") + '">' +
                            sigohEscapar(opcoes.badge || "Confirmação") +
                        "</span>" +
                        "<h2>" + sigohEscapar(opcoes.titulo || mensagem) + "</h2>" +
                    "</div>" +
                    '<button type="button" class="sigoh-modal__fechar" data-resposta="nao" aria-label="Fechar">&times;</button>' +
                "</div>" +
                (texto ? '<p class="sigoh-modal__mensagem">' + sigohEscapar(texto) + "</p>" : "") +
                (detalhes ? '<div class="sigoh-modal__detalhes">' + detalhes + "</div>" : "") +
                '<div class="sigoh-modal__botoes">' +
                    '<button type="button" class="sigoh-btn sigoh-btn--secundario" data-resposta="nao">Cancelar</button>' +
                    '<button type="button" class="sigoh-btn ' + (perigo ? "sigoh-btn--perigo" : "sigoh-btn--azul") + '" data-resposta="sim">' +
                        sigohEscapar(opcoes.botao || "Confirmar") +
                    "</button>" +
                "</div>" +
            "</div>";

        function fechar(resposta) {
            document.removeEventListener("keydown", teclado, true);
            fundo.remove();
            resolver(resposta);
        }

        function teclado(event) {
            if (event.key === "Escape") {
                event.stopPropagation();
                fechar(false);
            }
        }

        fundo.addEventListener("click", event => {
            if (event.target === fundo) return fechar(false);
            const botao = event.target.closest("[data-resposta]");
            if (botao) fechar(botao.dataset.resposta === "sim");
        });

        document.addEventListener("keydown", teclado, true);
        document.body.appendChild(fundo);
        fundo.querySelector('[data-resposta="nao"].sigoh-btn').focus();
    });
}
/* === SIGOH_AVISOS_END === */


/* =====================================================
   SIGOH - PORTAL DO PACIENTE
===================================================== */

// Dados demonstrativos
const pacientePadrao = {
    nome: "João da Silva",
    cpf: "000.000.000-00",
    email: "joao@email.com",
    telefone: "(62) 99999-0000"
};

// CONEXÃO COM O CADASTRO DE PACIENTES

// Guarda o ID do paciente escolhido no portal
const CHAVE_PACIENTE_ATUAL = "sigoh_portal_paciente_atual";

// Procura o paciente escolhido entre os pacientes ativos.
// Se não encontrar, o portal mostra o paciente demonstrativo.
const pacienteSelecionado = SIGOH.pacientes().find(p =>
    p.status === "Ativo" &&
    p.id === localStorage.getItem(CHAVE_PACIENTE_ATUAL)
);

// Recupera os dados do paciente
function carregarPaciente() {

    if (pacienteSelecionado) return { ...pacienteSelecionado };

    const dados = localStorage.getItem("sigoh_portal_paciente");

    if (dados) {
        try {
            return {
                ...pacientePadrao,
                ...JSON.parse(dados)
            };
        } catch (erro) {
            console.error("Erro ao carregar os dados do paciente:", erro);
        }
    }

    return { ...pacientePadrao };
}

let paciente = carregarPaciente();

// Atualiza as informações exibidas
function atualizarPerfil() {

    const primeiroNome = paciente.nome.trim().split(" ")[0];
    const inicial = primeiroNome.charAt(0).toUpperCase();

    document.getElementById("nomeSaudacao").textContent = primeiroNome;
    document.getElementById("nomeCabecalho").textContent = paciente.nome;

    document.getElementById("avatarPaciente").textContent = inicial;
    document.getElementById("avatarPerfil").textContent = inicial;

    document.getElementById("perfilNome").textContent = paciente.nome;
    document.getElementById("perfilCpf").textContent = paciente.cpf;
    document.getElementById("perfilEmail").textContent = paciente.email;
    document.getElementById("perfilTelefone").textContent = paciente.telefone;
}

// Elementos do modal
const modal = document.getElementById("modalPerfil");
const formulario = document.getElementById("formPerfil");

// Abre o modal
function abrirModal() {

    document.getElementById("editarNome").value = paciente.nome;
    document.getElementById("editarEmail").value = paciente.email;
    document.getElementById("editarTelefone").value = paciente.telefone;

    modal.classList.add("open");
}

// Fecha o modal
function fecharModal() {
    modal.classList.remove("open");
}

// Botão editar
document.getElementById("btnEditarPerfil")
    .addEventListener("click", abrirModal);

// Botão fechar
document.getElementById("btnFecharModal")
    .addEventListener("click", fecharModal);

// Botão cancelar
document.getElementById("btnCancelar")
    .addEventListener("click", fecharModal);

// Fecha ao clicar fora do modal
modal.addEventListener("click", function (evento) {

    if (evento.target === modal) {
        fecharModal();
    }

});

// Salvar alterações
formulario.addEventListener("submit", function (evento) {

    evento.preventDefault();

    const novoNome = document.getElementById("editarNome").value.trim();
    const novoEmail = document.getElementById("editarEmail").value.trim();
    const novoTelefone = document.getElementById("editarTelefone").value.trim();

    if (!novoNome || !novoEmail || !novoTelefone) {
        sigohAviso("Preencha todos os campos.");
        return;
    }

    paciente.nome = novoNome;
    paciente.email = novoEmail;
    paciente.telefone = novoTelefone;

    // Salva no LocalStorage
    if (pacienteSelecionado) {

        // Atualiza o cadastro usado nas outras telas
        const lista = SIGOH.pacientes().map(p =>
            p.id === paciente.id
                ? { ...p, nome: novoNome, email: novoEmail, telefone: novoTelefone }
                : p
        );

        localStorage.setItem("sigoh_pacientes", JSON.stringify(lista));
        preencherSeletor();

    } else {

        localStorage.setItem(
            "sigoh_portal_paciente",
            JSON.stringify(paciente)
        );

    }

    atualizarPerfil();
    fecharModal();

    sigohAviso("Perfil atualizado com sucesso!");

});

// Navegação entre as seções do portal
const linksMenu = document.querySelectorAll(".sidebar-menu a");

linksMenu.forEach(function (link) {

    const destino = link.getAttribute("href");

    if (destino && destino.startsWith("#")) {

        link.addEventListener("click", function (evento) {

            evento.preventDefault();

            const secao = document.querySelector(destino);

            if (secao) {
                secao.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }

        });

    }

});

// =====================================================
// ESCOLHER O PACIENTE
// =====================================================

const seletorPaciente = document.getElementById("pacientePortal");

// Coloca na lista o paciente demonstrativo e os pacientes ativos
function preencherSeletor() {

    seletorPaciente.innerHTML = "";
    seletorPaciente.add(new Option("Demonstração - João da Silva", ""));

    SIGOH.pacientes()
        .filter(p => p.status === "Ativo")
        .forEach(p => seletorPaciente.add(
            new Option(`${p.nome} - CPF: ${p.cpf}`, p.id)
        ));

    seletorPaciente.value = pacienteSelecionado?.id || "";
}

// Salva a escolha e recarrega a página com os dados do paciente
seletorPaciente.addEventListener("change", function () {
    localStorage.setItem(CHAVE_PACIENTE_ATUAL, seletorPaciente.value);
    location.reload();
});


// =====================================================
// CONSULTAS E EXAMES DO PACIENTE
// No paciente demonstrativo, continua o mock do HTML.
// =====================================================

function mostrarDadosDoPaciente() {

    const consultas = SIGOH.consultas()
        .filter(c => c.pacienteId === paciente.id);

    const exames = SIGOH.exames()
        .filter(e => e.pacienteId === paciente.id);

    // Uma consulta é futura quando ainda não passou,
    // não foi realizada e não foi cancelada
    const ehFutura = c =>
        c.data >= SIGOH.hoje() &&
        c.status !== "Realizada" &&
        !SIGOH.foiCancelada(c);

    const proximas = consultas
        .filter(ehFutura)
        .sort((a, b) =>
            (a.data + a.horario).localeCompare(b.data + b.horario)
        );

    const historico = consultas
        .filter(c => !ehFutura(c))
        .sort((a, b) =>
            (b.data + b.horario).localeCompare(a.data + a.horario)
        );

    const concluidos = exames.filter(e => e.status === "Concluído");

    // INDICADORES
    document.getElementById("totalConsultas").textContent = proximas.length;
    document.getElementById("totalExames").textContent = concluidos.length;
    document.getElementById("totalHistorico").textContent =
        consultas.filter(c => c.status === "Realizada").length;

    mostrarProximaConsulta(proximas[0]);

    // EXAMES
    document.getElementById("examesPortal").innerHTML = exames.map(e => `
        <article class="portal-exam">
            <div class="exam-icon">🧪</div>

            <div class="exam-description">
                <h3>${SIGOH.escapar([].concat(e.exames || []).join(", "))}</h3>
                <p>Solicitado em ${SIGOH.formatarData(e.data)}</p>
            </div>

            <span class="portal-status ${
                e.status === "Concluído" ? "completed" : "pending"
            }">
                ${e.status === "Concluído"
                    ? "Disponível"
                    : SIGOH.escapar(e.status)}
            </span>
        </article>
    `).join("") || "<p>Você ainda não possui exames.</p>";

    // HISTÓRICO
    document.getElementById("historicoPortal").innerHTML = historico.map(c => `
        <tr>
            <td>${SIGOH.formatarData(c.data)}</td>
            <td>${SIGOH.escapar(SIGOH.nomeMedico(c))}</td>
            <td>${SIGOH.escapar(c.especialidade)}</td>
            <td>
                <span class="portal-status ${
                    c.status === "Realizada" ? "completed" : "pending"
                }">
                    ${SIGOH.escapar(c.status)}
                </span>
            </td>
        </tr>
    `).join("") ||
    '<tr><td colspan="4">Nenhuma consulta no histórico.</td></tr>';
}

function mostrarProximaConsulta(consulta) {

    const status = document.getElementById("statusProxima");
    const area = document.getElementById("proximaConsulta");

    if (!consulta) {
        status.style.display = "none";
        area.innerHTML = "<p>Você não possui consultas agendadas.</p>";
        return;
    }

    // O horário evita que o navegador mostre o dia anterior
    const data = new Date(consulta.data + "T00:00:00");

    const mes = data
        .toLocaleDateString("pt-BR", { month: "short" })
        .replace(".", "")
        .toUpperCase();

    const diaSemana = data
        .toLocaleDateString("pt-BR", { weekday: "long" });

    status.textContent = consulta.status;

    area.innerHTML = `
        <div class="appointment-date">
            <span>${mes}</span>
            <strong>${consulta.data.split("-")[2]}</strong>
            <small>${diaSemana}</small>
        </div>

        <div class="appointment-description">
            <h3>Consulta de ${SIGOH.escapar(consulta.especialidade)}</h3>
            <p>${SIGOH.escapar(SIGOH.nomeMedico(consulta))}</p>

            <div class="appointment-details">
                <span>🕒 ${SIGOH.escapar(consulta.horario)}</span>
                <span>📍 ${SIGOH.escapar(consulta.sala)}</span>
            </div>
        </div>

        <div class="appointment-specialty">
            <span>Especialidade</span>
            <strong>${SIGOH.escapar(consulta.especialidade)}</strong>
        </div>
    `;
}

// Inicialização
preencherSeletor();
atualizarPerfil();

if (pacienteSelecionado) mostrarDadosDoPaciente();
