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


/* =========================================
   MÉDICOS - SIGOH
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const CHAVE_STORAGE = "sigoh_medicos";

    // ELEMENTOS DA PÁGINA
    const listaMedicos = document.getElementById("listaMedicos");
    const medicosVazios = document.getElementById("medicosVazios");

    const totalMedicos = document.getElementById("totalMedicos");
    const medicosAtivos = document.getElementById("medicosAtivos");
    const totalEspecialidades = document.getElementById("totalEspecialidades");

    const pesquisaMedico = document.getElementById("pesquisaMedico");
    const filtroStatus = document.getElementById("filtroStatus");

    // MODAL DE CADASTRO
    const modalMedico = document.getElementById("modalMedico");
    const formMedico = document.getElementById("formMedico");

    const btnAbrirCadastro = document.getElementById("btnAbrirCadastro");
    const btnFecharModal = document.getElementById("btnFecharModal");
    const btnCancelarMedico = document.getElementById("btnCancelarMedico");

    const tituloModalMedico = document.getElementById("tituloModalMedico");

    // ESPECIALIDADE PERSONALIZADA
    const especialidadeMedico = document.getElementById("especialidadeMedico");
    const campoOutraEspecialidade = document.getElementById("campoOutraEspecialidade");
    const outraEspecialidade = document.getElementById("outraEspecialidade");

    // MODAL DE DETALHES
    const modalDetalhesMedico = document.getElementById("modalDetalhesMedico");
    const btnFecharDetalhes = document.getElementById("btnFecharDetalhes");
    const conteudoDetalhesMedico = document.getElementById("conteudoDetalhesMedico");

    // CAMPOS
    const campos = {
        id: document.getElementById("medicoId"),
        nome: document.getElementById("nomeMedico"),
        telefone: document.getElementById("telefoneMedico"),
        email: document.getElementById("emailMedico"),
        crm: document.getElementById("crmMedico"),
        uf: document.getElementById("ufCrm"),
        especialidade: especialidadeMedico,
        outraEspecialidade: outraEspecialidade,
        dias: document.getElementById("diasAtendimento"),
        horario: document.getElementById("horarioAtendimento"),
        status: document.getElementById("statusMedico")
    };

    let medicos = carregarMedicos();

    // =====================================
    // LOCAL STORAGE
    // =====================================

    function carregarMedicos() {

        try {
            const dados = localStorage.getItem(CHAVE_STORAGE);

            if (!dados) return [];

            const resultado = JSON.parse(dados);

            return Array.isArray(resultado) ? resultado : [];

        } catch (erro) {
            console.error("Erro ao carregar médicos:", erro);
            return [];
        }
    }

    function salvarMedicos() {

        try {
            localStorage.setItem(
                CHAVE_STORAGE,
                JSON.stringify(medicos)
            );

            return true;

        } catch (erro) {
            console.error("Erro ao salvar médicos:", erro);
            sigohAviso("Não foi possível salvar os dados no navegador.");
            return false;
        }
    }

    // =====================================
    // UTILITÁRIOS
    // =====================================

    function gerarId() {

        if (window.crypto && crypto.randomUUID) {
            return crypto.randomUUID();
        }

        return Date.now().toString(36) +
            Math.random().toString(36).substring(2);
    }

    function escaparHTML(valor) {

        return String(valor ?? "").replace(/[&<>"']/g, caractere => {

            const entidades = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            };

            return entidades[caractere];
        });
    }

    function formatarTelefone(valor) {

        let numero = valor.replace(/\D/g, "").substring(0, 11);

        if (numero.length <= 10) {

            return numero
                .replace(/^(\d{2})(\d)/, "($1) $2")
                .replace(/(\d{4})(\d)/, "$1-$2");
        }

        return numero
            .replace(/^(\d{2})(\d)/, "($1) $2")
            .replace(/(\d{5})(\d)/, "$1-$2");
    }

    function obterIniciais(nome) {

        return nome
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(parte => parte[0])
            .join("")
            .toUpperCase();
    }

    function obterEspecialidade() {

        if (campos.especialidade.value === "Outra") {
            return campos.outraEspecialidade.value.trim();
        }

        return campos.especialidade.value;
    }

    // =====================================
    // INDICADORES
    // =====================================

    function atualizarIndicadores() {

        const ativos = medicos.filter(
            medico => medico.status === "Ativo"
        ).length;

        const especialidades = new Set(
            medicos.map(medico => medico.especialidade)
                .filter(Boolean)
        );

        totalMedicos.textContent = medicos.length;
        medicosAtivos.textContent = ativos;
        totalEspecialidades.textContent = especialidades.size;
    }

    // =====================================
    // RENDERIZAR CARDS
    // =====================================

    function renderizarMedicos() {

        const pesquisa = pesquisaMedico.value
            .trim()
            .toLowerCase();

        const statusSelecionado = filtroStatus.value;

        const filtrados = medicos.filter(medico => {

            const correspondePesquisa = [
                medico.nome,
                medico.crm,
                medico.especialidade
            ].some(valor =>
                String(valor || "").toLowerCase().includes(pesquisa)
            );

            const correspondeStatus =
                statusSelecionado === "todos" ||
                medico.status === statusSelecionado;

            return correspondePesquisa && correspondeStatus;
        });

        listaMedicos.innerHTML = "";

        atualizarIndicadores();

        if (filtrados.length === 0) {
            medicosVazios.hidden = false;
            return;
        }

        medicosVazios.hidden = true;

        filtrados.forEach(medico => {

            const card = document.createElement("article");

            card.className = "medico-card";

            const statusClasse =
                medico.status === "Ativo" ? "ativo" : "inativo";

            card.innerHTML = `

                <div class="medico-card__topo">

                    <div class="medico-card__identidade">

                        <div class="medico-avatar">
                            ${escaparHTML(obterIniciais(medico.nome))}
                        </div>

                        <div>
                            <h3>${escaparHTML(medico.nome)}</h3>

                            <p>
                                CRM ${escaparHTML(medico.crm)}
                                / ${escaparHTML(medico.uf)}
                            </p>
                        </div>

                    </div>

                    <span class="medico-status ${statusClasse}">
                        ${escaparHTML(medico.status)}
                    </span>

                </div>

                <span class="medico-card__especialidade">
                    ${escaparHTML(medico.especialidade)}
                </span>

                <div class="medico-card__dados">

                    <div class="medico-card__dado">
                        <span>Telefone</span>
                        <strong>${escaparHTML(medico.telefone)}</strong>
                    </div>

                    <div class="medico-card__dado">
                        <span>Disponibilidade</span>
                        <strong>${escaparHTML(medico.dias)}</strong>
                    </div>

                    <div class="medico-card__dado">
                        <span>Horário</span>
                        <strong>${escaparHTML(medico.horario)}</strong>
                    </div>

                </div>

                <div class="medico-card__acoes">

                    <button type="button"
                        data-acao="detalhes"
                        data-id="${escaparHTML(medico.id)}">
                        Detalhes
                    </button>

                    <button type="button"
                        data-acao="editar"
                        data-id="${escaparHTML(medico.id)}">
                        Editar
                    </button>

                    <button type="button"
                        class="acao-excluir"
                        data-acao="excluir"
                        data-id="${escaparHTML(medico.id)}">
                        Excluir
                    </button>

                </div>

            `;

            listaMedicos.appendChild(card);
        });
    }

    // =====================================
    // ESPECIALIDADE PERSONALIZADA
    // =====================================

    campos.especialidade.addEventListener("change", () => {

        const outra = campos.especialidade.value === "Outra";

        campoOutraEspecialidade.hidden = !outra;
        campos.outraEspecialidade.required = outra;

        if (outra) {
            campos.outraEspecialidade.focus();
        } else {
            campos.outraEspecialidade.value = "";
        }
    });

    // =====================================
    // MODAIS
    // =====================================

    function abrirModal() {

        modalMedico.hidden = false;
        document.body.style.overflow = "hidden";

        campos.nome.focus();
    }

    function fecharModal() {

        modalMedico.hidden = true;
        document.body.style.overflow = "";
    }

    function abrirCadastro() {

        formMedico.reset();

        campos.id.value = "";
        campos.status.value = "Ativo";

        campoOutraEspecialidade.hidden = true;
        campos.outraEspecialidade.required = false;

        tituloModalMedico.textContent = "Cadastrar médico";

        abrirModal();
    }

    function fecharDetalhes() {

        modalDetalhesMedico.hidden = true;
        document.body.style.overflow = "";
    }

    // =====================================
    // VALIDAÇÃO
    // =====================================

    function validarDados(dados, idAtual) {

        const crmExistente = medicos.some(medico =>

            medico.crm.replace(/\D/g, "") ===
                dados.crm.replace(/\D/g, "") &&

            medico.uf === dados.uf &&

            medico.id !== idAtual
        );

        if (crmExistente) {

            sigohAviso("Já existe um médico cadastrado com esse CRM e UF.");

            campos.crm.focus();

            return false;
        }

        if (!/^\d+$/.test(dados.crm)) {

            sigohAviso("O CRM deve conter apenas números.");

            campos.crm.focus();

            return false;
        }

        const emailExistente = medicos.some(medico =>

            medico.email.toLowerCase() === dados.email.toLowerCase() &&
            medico.id !== idAtual
        );

        if (emailExistente) {

            sigohAviso("Esse e-mail já está cadastrado.");

            campos.email.focus();

            return false;
        }

        if (
            !dados.nome ||
            !dados.especialidade ||
            !dados.telefone ||
            !dados.email ||
            !dados.dias ||
            !dados.horario
        ) {

            sigohAviso("Preencha todos os campos obrigatórios.");

            return false;
        }

        return true;
    }

    // =====================================
    // CADASTRAR / EDITAR
    // =====================================

    formMedico.addEventListener("submit", event => {

        event.preventDefault();

        const idAtual = campos.id.value;

        const dados = {

            nome: campos.nome.value.trim(),

            telefone: formatarTelefone(campos.telefone.value),

            email: campos.email.value.trim(),

            crm: campos.crm.value.trim(),

            uf: campos.uf.value,

            especialidade: obterEspecialidade(),

            dias: campos.dias.value.trim(),

            horario: campos.horario.value.trim(),

            status: campos.status.value

        };

        if (!validarDados(dados, idAtual)) {
            return;
        }

        if (idAtual) {

            const indice = medicos.findIndex(
                medico => medico.id === idAtual
            );

            if (indice === -1) {
                sigohAviso("Médico não encontrado.");
                return;
            }

            const anterior = { ...medicos[indice] };

            medicos[indice] = {
                ...medicos[indice],
                ...dados
            };

            if (!salvarMedicos()) {
                medicos[indice] = anterior;
                return;
            }

            sigohAviso("Médico atualizado com sucesso!");

        } else {

            const novoMedico = {

                id: gerarId(),

                ...dados,

                dataCadastro: new Date().toISOString()

            };

            medicos.push(novoMedico);

            if (!salvarMedicos()) {
                medicos.pop();
                return;
            }

            sigohAviso("Médico cadastrado com sucesso!");
        }

        fecharModal();

        renderizarMedicos();
    });

    // =====================================
    // EDITAR MÉDICO
    // =====================================

    function editarMedico(id) {

        const medico = medicos.find(
            item => item.id === id
        );

        if (!medico) return;

        formMedico.reset();

        campos.id.value = medico.id;
        campos.nome.value = medico.nome;
        campos.telefone.value = medico.telefone;
        campos.email.value = medico.email;
        campos.crm.value = medico.crm;
        campos.uf.value = medico.uf;
        campos.dias.value = medico.dias;
        campos.horario.value = medico.horario;
        campos.status.value = medico.status;

        const opcoes = Array.from(campos.especialidade.options);

        const especialidadeExiste = opcoes.some(
            opcao => opcao.value === medico.especialidade
        );

        if (especialidadeExiste) {

            campos.especialidade.value = medico.especialidade;

            campoOutraEspecialidade.hidden = true;
            campos.outraEspecialidade.required = false;

        } else {

            campos.especialidade.value = "Outra";

            campoOutraEspecialidade.hidden = false;
            campos.outraEspecialidade.required = true;

            campos.outraEspecialidade.value = medico.especialidade;
        }

        tituloModalMedico.textContent = "Editar médico";

        abrirModal();
    }

    // =====================================
    // EXCLUIR MÉDICO
    // =====================================

    async function excluirMedico(id) {

        const medico = medicos.find(
            item => item.id === id
        );

        if (!medico) return;

        const confirmar = await sigohConfirmar({ badge: "Exclus\u00e3o", titulo: "Excluir m\u00e9dico " + medico.nome + "?", texto: "Esta a\u00e7\u00e3o remove o cadastro do m\u00e9dico permanentemente.", detalhes: [["M\u00e9dico", medico.nome], ["CRM", medico.crm + " / " + medico.uf], ["Especialidade", medico.especialidade]], botao: "Sim, excluir" },
            `Deseja realmente excluir o médico ${medico.nome}?`
        );

        if (!confirmar) return;

        const anteriores = [...medicos];

        medicos = medicos.filter(
            item => item.id !== id
        );

        if (!salvarMedicos()) {
            medicos = anteriores;
            return;
        }

        renderizarMedicos();

        sigohAviso("Médico excluído com sucesso!");
    }

    // =====================================
    // DETALHES DO MÉDICO
    // =====================================

    function visualizarDetalhes(id) {

        const medico = medicos.find(
            item => item.id === id
        );

        if (!medico) return;

        conteudoDetalhesMedico.innerHTML = `

            <div class="detalhe-medico-item">
                <span>Nome completo</span>
                <strong>${escaparHTML(medico.nome)}</strong>
            </div>

            <div class="detalhe-medico-item">
                <span>CRM</span>
                <strong>
                    ${escaparHTML(medico.crm)}
                    / ${escaparHTML(medico.uf)}
                </strong>
            </div>

            <div class="detalhe-medico-item">
                <span>Especialidade</span>
                <strong>${escaparHTML(medico.especialidade)}</strong>
            </div>

            <div class="detalhe-medico-item">
                <span>Telefone</span>
                <strong>${escaparHTML(medico.telefone)}</strong>
            </div>

            <div class="detalhe-medico-item">
                <span>E-mail</span>
                <strong>${escaparHTML(medico.email)}</strong>
            </div>

            <div class="detalhe-medico-item">
                <span>Situação</span>
                <strong>${escaparHTML(medico.status)}</strong>
            </div>

            <div class="detalhe-medico-item">
                <span>Dias de atendimento</span>
                <strong>${escaparHTML(medico.dias)}</strong>
            </div>

            <div class="detalhe-medico-item">
                <span>Horário de atendimento</span>
                <strong>${escaparHTML(medico.horario)}</strong>
            </div>

            <div class="detalhe-medico-item">
                <span>Data do cadastro</span>
                <strong>
                    ${medico.dataCadastro
                        ? new Date(medico.dataCadastro).toLocaleDateString("pt-BR")
                        : "Não informado"}
                </strong>
            </div>

        `;

        modalDetalhesMedico.hidden = false;

        document.body.style.overflow = "hidden";
    }

    // =====================================
    // EVENTOS DOS CARDS
    // =====================================

    listaMedicos.addEventListener("click", event => {

        const botao = event.target.closest("button[data-acao]");

        if (!botao) return;

        const id = botao.dataset.id;
        const acao = botao.dataset.acao;

        if (acao === "detalhes") {
            visualizarDetalhes(id);
        }

        if (acao === "editar") {
            editarMedico(id);
        }

        if (acao === "excluir") {
            excluirMedico(id);
        }
    });

    // =====================================
    // PESQUISA
    // =====================================

    pesquisaMedico.addEventListener("input", renderizarMedicos);

    filtroStatus.addEventListener("change", renderizarMedicos);

    // =====================================
    // MÁSCARA DE TELEFONE
    // =====================================

    campos.telefone.addEventListener("input", () => {

        campos.telefone.value = formatarTelefone(
            campos.telefone.value
        );
    });

    // =====================================
    // EVENTOS DOS MODAIS
    // =====================================

    btnAbrirCadastro.addEventListener("click", abrirCadastro);

    btnFecharModal.addEventListener("click", fecharModal);

    btnCancelarMedico.addEventListener("click", fecharModal);

    btnFecharDetalhes.addEventListener("click", fecharDetalhes);

    modalMedico.addEventListener("click", event => {

        if (event.target === modalMedico) {
            fecharModal();
        }
    });

    modalDetalhesMedico.addEventListener("click", event => {

        if (event.target === modalDetalhesMedico) {
            fecharDetalhes();
        }
    });

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            if (!modalMedico.hidden) {
                fecharModal();
            }

            if (!modalDetalhesMedico.hidden) {
                fecharDetalhes();
            }
        }
    });

    // =====================================
    // INICIALIZAÇÃO
    // =====================================

    renderizarMedicos();

});
