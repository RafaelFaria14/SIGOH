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
   PACIENTES - SIGOH
========================================= */

// Aguarda o carregamento completo do HTML antes de executar o JavaScript.
document.addEventListener("DOMContentLoaded", () => {

    // Nome utilizado para salvar e recuperar os pacientes no LocalStorage.
    const CHAVE_STORAGE = "sigoh_pacientes";

    // =====================================
    // ELEMENTOS DA PÁGINA
    // =====================================

    // Local onde os cards dos pacientes serão exibidos.
    const listaPacientes = document.getElementById("listaPacientes");
    const pacientesVazios = document.getElementById("pacientesVazios");

    // Elementos que mostram a quantidade de pacientes.
    const totalPacientes = document.getElementById("totalPacientes");
    const pacientesAtivos = document.getElementById("pacientesAtivos");
    const pacientesInativos = document.getElementById("pacientesInativos");

    // Campo de pesquisa e filtro por situação.
    const pesquisaPaciente = document.getElementById("pesquisaPaciente");
    const filtroStatus = document.getElementById("filtroStatus");

    // =====================================
    // MODAL DE CADASTRO E EDIÇÃO
    // =====================================

    const modalPaciente = document.getElementById("modalPaciente");
    const formPaciente = document.getElementById("formPaciente");

    const btnAbrirCadastro = document.getElementById("btnAbrirCadastro");
    const btnFecharModal = document.getElementById("btnFecharModal");
    const btnCancelarPaciente = document.getElementById("btnCancelarPaciente");

    const tituloModalPaciente = document.getElementById("tituloModalPaciente");
    const avisoSenha = document.getElementById("avisoSenha");

    // =====================================
    // MODAL DE DETALHES
    // =====================================

    const modalDetalhes = document.getElementById("modalDetalhes");
    const btnFecharDetalhes = document.getElementById("btnFecharDetalhes");
    const conteudoDetalhesPaciente = document.getElementById("conteudoDetalhesPaciente");

    // =====================================
    // CAMPOS DO FORMULÁRIO
    // =====================================

    // Agrupa os campos do formulário em um único objeto.
    const campos = {
        id: document.getElementById("pacienteId"),
        nome: document.getElementById("nomePaciente"),
        cpf: document.getElementById("cpfPaciente"),
        nascimento: document.getElementById("nascimentoPaciente"),
        sexo: document.getElementById("sexoPaciente"),
        status: document.getElementById("statusPaciente"),
        telefone: document.getElementById("telefonePaciente"),
        email: document.getElementById("emailPaciente"),
        endereco: document.getElementById("enderecoPaciente"),
        usuario: document.getElementById("usuarioPaciente"),
        senha: document.getElementById("senhaPaciente")
    };

    // Carrega os pacientes salvos quando a página é aberta.
    let pacientes = carregarPacientes();


    // =====================================
    // LOCAL STORAGE
    // =====================================

    // Recupera os pacientes que já foram salvos no navegador.
    function carregarPacientes() {

        try {
            const dados = localStorage.getItem(CHAVE_STORAGE);

            // Se não houver dados salvos, retorna uma lista vazia.
            if (!dados) {
                return [];
            }

            // Converte o texto JSON em uma lista JavaScript.
            const resultado = JSON.parse(dados);

            // Garante que o resultado seja uma lista.
            return Array.isArray(resultado) ? resultado : [];

        } catch (erro) {

            // Mostra o erro no console caso a leitura falhe.
            console.error("Erro ao carregar pacientes:", erro);

            return [];
        }
    }

    // Salva a lista atualizada de pacientes no navegador.
    function salvarPacientes() {

        try {

            localStorage.setItem(
                CHAVE_STORAGE,
                JSON.stringify(pacientes)
            );

            return true;

        } catch (erro) {

            console.error("Erro ao salvar pacientes:", erro);

            sigohAviso("Não foi possível salvar os dados no navegador.");

            return false;
        }
    }


    // =====================================
    // UTILITÁRIOS
    // =====================================

    // Gera um identificador único para cada paciente.
    function gerarId() {

        // Tenta gerar um identificador usando o recurso do navegador.
        if (window.crypto && crypto.randomUUID) {
            return crypto.randomUUID();
        }

    }

    // Troca caracteres especiais para que os textos digitados
    // apareçam como texto, e não como código HTML.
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

    // Formata o CPF com pontos e hífen.
    // Exemplo: 12345678901 -> 123.456.789-01.
    // "//"	Delimita a expressão regular.
    // \D //Encontra qualquer caractere que não seja um número.
    // g //Procura todas as ocorrências.
    // "" //Substitui por nada, ou seja, remove
    function formatarCPF(valor) {                                                   

        return valor
            .replace(/\D/g, "")

         // "//"	Delimita a expressão regular.
        // \D //Encontra qualquer caractere que não seja um número.
        // g //Procura todas as ocorrências.
        // "" //Substitui por nada, ou seja, remove
            .replace(/(\d{3})(\d)/, "$1.$2")
        // \d significa um número.
        //{3} significa exatamente três números.
        //(\d{3}) guarda os três primeiros números em um grupo.
        //(\d) guarda o próximo número em outro grupo.
        //$1 representa o primeiro grupo.
        //$2 representa o segundo grupo.

            .replace(/(\d{3})(\d)/, "$1.$2")
             // \d significa um número.
        //{3} significa exatamente três números.
        //(\d{3}) guarda os três primeiros números em um grupo.
        //(\d) guarda o próximo número em outro grupo.
        //$1 representa o primeiro grupo.
        //$2 representa o segundo grupo.

            .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
         // Essa linha coloca o hífen antes dos dois últimos números.
         //\d{3}: encontra três números.
        //\d{1,2}: encontra um ou dois números.
        //$: indica o final do texto.
        // $1: representa o primeiro grupo.
        //$2: representa o segundo grupo.

    }

    // Formata o telefone para facilitar a leitura.
    function formatarTelefone(valor) {

        let numero = valor.replace(/\D/g, "");

        // Limita o telefone a 11 números.
        numero = numero.substring(0, 11);

        if (numero.length <= 10) {

            return numero
                .replace(/^(\d{2})(\d)/, "($1) $2")
                .replace(/(\d{4})(\d)/, "$1-$2");
        }

        return numero
            .replace(/^(\d{2})(\d)/, "($1) $2")
            .replace(/(\d{5})(\d)/, "$1-$2");
    }

    // Pega as iniciais das duas primeiras palavras do nome.
    // Exemplo: Ana Mendonça -> AM.
    function obterIniciais(nome) {

        return nome
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(parte => parte[0])
            .join("")
            .toUpperCase();
    }

    // Converte a data para o formato brasileiro.
    // Exemplo: 2004-08-15 -> 15/08/2004.
    function formatarData(data) {

        if (!data) return "Não informado";

        const partes = data.split("-");

        if (partes.length !== 3) return data;

        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }


    // =====================================
    // VALIDAÇÕES
    // =====================================

    // Verifica apenas se o CPF possui 11 números.
    function validarCPF(cpf) {

        const numero = cpf.replace(/\D/g, "");

        return numero.length === 11;
    }

    // Verifica se os dados do paciente podem ser cadastrados.
    function validarDados(dados, idAtual) {

        const cpfNumerico = dados.cpf.replace(/\D/g, "");

        // Verifica a quantidade de números do CPF.
        if (!validarCPF(dados.cpf)) {

            sigohAviso("Informe um CPF com 11 dígitos.");

            campos.cpf.focus();

            return false;
        }

        // Verifica se outro paciente já utiliza esse CPF.
        const cpfExistente = pacientes.some(paciente =>
            paciente.cpf.replace(/\D/g, "") === cpfNumerico &&
            paciente.id !== idAtual
        );

        if (cpfExistente) {

            sigohAviso("Já existe um paciente cadastrado com esse CPF.");

            campos.cpf.focus();

            return false;
        }

        // Verifica se o nome de usuário já está sendo utilizado.
        const usuarioExistente = pacientes.some(paciente =>
            paciente.usuario.toLowerCase() === dados.usuario.toLowerCase() &&
            paciente.id !== idAtual
        );

        if (usuarioExistente) {

            sigohAviso("Esse nome de usuário já está sendo utilizado.");

            campos.usuario.focus();

            return false;
        }

        // Converte a data de nascimento para permitir a comparação.
        const dataNascimento = new Date(
            dados.nascimento + "T00:00:00"
        );

        // Impede datas inválidas ou posteriores ao dia atual.
        if (
            Number.isNaN(dataNascimento.getTime()) ||
            dataNascimento > new Date()
        ) {

            sigohAviso("Informe uma data de nascimento válida.");

            campos.nascimento.focus();

            return false;
        }

        return true;
    }


    // =====================================
    // ATUALIZAR INDICADORES
    // =====================================

    // Conta quantos pacientes estão ativos e inativos.
    function atualizarIndicadores() {

        const ativos = pacientes.filter(
            paciente => paciente.status === "Ativo"
        ).length;

        const inativos = pacientes.filter(
            paciente => paciente.status === "Inativo"
        ).length;

        // Atualiza os números apresentados na página.
        totalPacientes.textContent = pacientes.length;
        pacientesAtivos.textContent = ativos;
        pacientesInativos.textContent = inativos;
    }


    // =====================================
    // RENDERIZAR CARDS
    // =====================================

    // Cria e atualiza os cards dos pacientes na página.
    function renderizarPacientes() {

        // Obtém o texto digitado na pesquisa.
        const pesquisa = pesquisaPaciente.value
            .trim()
            .toLowerCase();

        // Obtém o status escolhido no filtro.
        const statusSelecionado = filtroStatus.value;

        // Filtra os pacientes conforme a pesquisa e o status.
        const filtrados = pacientes.filter(paciente => {

            const nome = paciente.nome.toLowerCase();

            const cpf = paciente.cpf.toLowerCase();

            // Pesquisa pelo nome ou CPF.
            const correspondePesquisa =
                nome.includes(pesquisa) ||
                cpf.includes(pesquisa);

            // Verifica se o status corresponde ao filtro.
            const correspondeStatus =
                statusSelecionado === "todos" ||
                paciente.status === statusSelecionado;

            return correspondePesquisa && correspondeStatus;
        });

        // Limpa os cards antigos antes de criar os novos.
        listaPacientes.innerHTML = "";

        // Atualiza os indicadores da página.
        atualizarIndicadores();

        // Mostra uma mensagem caso nenhum paciente seja encontrado.
        if (filtrados.length === 0) {

            pacientesVazios.hidden = false;

            return;
        }

        pacientesVazios.hidden = true;

        // Percorre a lista filtrada e cria um card para cada paciente.
        filtrados.forEach(paciente => {

            const card = document.createElement("article");

            card.className = "paciente-card";

            // Define a classe visual conforme o status.
            const statusClasse =
                paciente.status === "Ativo" ? "ativo" : "inativo";

            // Conteúdo HTML de cada card.
            card.innerHTML = `

                <div class="paciente-card__topo">

                    <div class="paciente-card__identidade">

                        <div class="paciente-avatar">
                            ${escaparHTML(obterIniciais(paciente.nome))}
                        </div>

                        <div>
                            <h3>${escaparHTML(paciente.nome)}</h3>

                            <p>CPF: ${escaparHTML(paciente.cpf)}</p>
                        </div>

                    </div>

                    <span class="paciente-status ${statusClasse}">
                        ${escaparHTML(paciente.status)}
                    </span>

                </div>

                <div class="paciente-card__dados">

                    <div class="paciente-card__dado">
                        <span>Telefone</span>
                        <strong>${escaparHTML(paciente.telefone)}</strong>
                    </div>

                    <div class="paciente-card__dado">
                        <span>E-mail</span>
                        <strong>${escaparHTML(paciente.email)}</strong>
                    </div>

                    <div class="paciente-card__dado">
                        <span>Nascimento</span>
                        <strong>${formatarData(paciente.nascimento)}</strong>
                    </div>

                </div>

                <div class="paciente-card__acoes">

                    <button type="button" data-acao="detalhes"
                        data-id="${escaparHTML(paciente.id)}">
                        Detalhes
                    </button>

                    <button type="button" data-acao="editar"
                        data-id="${escaparHTML(paciente.id)}">
                        Editar
                    </button>

                    <button type="button"
                        class="acao-excluir"
                        data-acao="excluir"
                        data-id="${escaparHTML(paciente.id)}">
                        Excluir
                    </button>

                </div>

            `;

            // Adiciona o card criado à lista da página.
            listaPacientes.appendChild(card);
        });
    }


    // =====================================
    // ABRIR E FECHAR MODAL
    // =====================================

    // Exibe o modal de cadastro e edição.
    function abrirModal() {

        modalPaciente.hidden = false;

        // Coloca o cursor no campo de nome.
        campos.nome.focus();

        // Impede a rolagem da página enquanto o modal está aberto.
        document.body.style.overflow = "hidden";
    }

    // Esconde o modal de cadastro e edição.
    function fecharModal() {

        modalPaciente.hidden = true;

        // Libera novamente a rolagem da página.
        document.body.style.overflow = "";
    }

    // Prepara o formulário para um novo cadastro.
    function abrirCadastro() {

        formPaciente.reset();

        // Limpa o ID para indicar que é um novo paciente.
        campos.id.value = "";

        campos.status.value = "Ativo";

        // Torna a senha obrigatória no cadastro.
        campos.senha.required = true;

        tituloModalPaciente.textContent = "Cadastrar paciente";

        avisoSenha.textContent =
            "Informe uma senha para criar o acesso do paciente.";

        abrirModal();
    }


    // =====================================
    // CADASTRAR / EDITAR
    // =====================================

    // Executado quando o formulário é enviado.
    formPaciente.addEventListener("submit", event => {

        // Impede que a página seja recarregada pelo formulário.
        event.preventDefault();

        // Se houver ID, significa que estamos editando.
        const idAtual = campos.id.value;

        // Reúne os valores digitados no formulário.
        const dados = {

            nome: campos.nome.value.trim(),

            cpf: formatarCPF(campos.cpf.value),

            nascimento: campos.nascimento.value,

            sexo: campos.sexo.value,

            status: campos.status.value,

            telefone: formatarTelefone(campos.telefone.value),

            email: campos.email.value.trim(),

            endereco: campos.endereco.value.trim(),

            usuario: campos.usuario.value.trim(),

            senha: campos.senha.value

        };

        // Exige senha quando for um cadastro novo.
        if (!dados.senha && !idAtual) {

            sigohAviso("Informe uma senha para cadastrar o paciente.");

            campos.senha.focus();

            return;
        }

        // Interrompe o processo se os dados forem inválidos.
        if (!validarDados(dados, idAtual)) {
            return;
        }

        // Se existe ID, atualiza um paciente já cadastrado.
        if (idAtual) {

            // Procura a posição do paciente na lista.
            const indice = pacientes.findIndex(
                paciente => paciente.id === idAtual
            );

            if (indice === -1) {

                sigohAviso("Paciente não encontrado.");

                return;
            }

            // Guarda a senha antiga caso o campo fique vazio.
            const senhaAnterior = pacientes[indice].senha;

            // Atualiza os dados sem perder as informações anteriores.
            pacientes[indice] = {
                ...pacientes[indice],
                ...dados,
                senha: dados.senha || senhaAnterior
            };

            if (!salvarPacientes()) return;

            sigohAviso("Paciente atualizado com sucesso!");

        } else {

            // Cria um novo objeto com ID e data do cadastro.
            const novoPaciente = {
                id: gerarId(),
                ...dados,
                dataCadastro: new Date().toISOString()
            };

            // Adiciona o novo paciente à lista.
            pacientes.push(novoPaciente);

            // Se não conseguir salvar, desfaz a inclusão.
            if (!salvarPacientes()) {
                pacientes.pop();
                return;
            }

            sigohAviso("Paciente cadastrado com sucesso!");
        }

        // Fecha o formulário e atualiza os cards.
        fecharModal();

        renderizarPacientes();
    });


    // =====================================
    // EDITAR PACIENTE
    // =====================================

    // Localiza um paciente e preenche o formulário com seus dados.
    function editarPaciente(id) {

        const paciente = pacientes.find(
            item => item.id === id
        );

        if (!paciente) return;

        formPaciente.reset();

        // Preenche os campos com os dados encontrados.
        campos.id.value = paciente.id;
        campos.nome.value = paciente.nome;
        campos.cpf.value = paciente.cpf;
        campos.nascimento.value = paciente.nascimento;
        campos.sexo.value = paciente.sexo;
        campos.status.value = paciente.status;
        campos.telefone.value = paciente.telefone;
        campos.email.value = paciente.email;
        campos.endereco.value = paciente.endereco;
        campos.usuario.value = paciente.usuario;

        // A senha não é preenchida novamente.
        campos.senha.value = "";
        campos.senha.required = false;

        tituloModalPaciente.textContent = "Editar paciente";

        avisoSenha.textContent =
            "Deixe a senha vazia para manter a senha atual.";

        abrirModal();
    }


    // =====================================
    // EXCLUIR PACIENTE
    // =====================================

    // Remove um paciente da lista após confirmação.
    async function excluirPaciente(id) {

        const paciente = pacientes.find(
            item => item.id === id
        );

        if (!paciente) return;

        // Pede confirmação antes de excluir.
        const confirmar = await sigohConfirmar({ badge: "Exclus\u00e3o", titulo: "Excluir paciente " + paciente.nome + "?", texto: "Esta a\u00e7\u00e3o remove o cadastro do paciente permanentemente.", detalhes: [["Paciente", paciente.nome], ["CPF", paciente.cpf], ["Telefone", paciente.telefone]], botao: "Sim, excluir" },
            `Deseja realmente excluir o paciente ${paciente.nome}?`
        );

        if (!confirmar) return;

        // Guarda uma cópia para recuperar os dados se houver erro.
        const pacientesAnteriores = [...pacientes];

        // Cria uma nova lista sem o paciente escolhido.
        pacientes = pacientes.filter(
            item => item.id !== id
        );

        // Se não conseguir salvar, recupera a lista anterior.
        if (!salvarPacientes()) {
            pacientes = pacientesAnteriores;
            return;
        }

        renderizarPacientes();

        sigohAviso("Paciente excluído com sucesso!");
    }


    // =====================================
    // VISUALIZAR DETALHES
    // =====================================

    // Exibe informações completas de um paciente.
    function visualizarDetalhes(id) {

        const paciente = pacientes.find(
            item => item.id === id
        );

        if (!paciente) return;

        // Monta o conteúdo do modal com os dados do paciente.
        conteudoDetalhesPaciente.innerHTML = `

            <div class="detalhe-item">
                <span>Nome completo</span>
                <strong>${escaparHTML(paciente.nome)}</strong>
            </div>

            <div class="detalhe-item">
                <span>CPF</span>
                <strong>${escaparHTML(paciente.cpf)}</strong>
            </div>

            <div class="detalhe-item">
                <span>Data de nascimento</span>
                <strong>${formatarData(paciente.nascimento)}</strong>
            </div>

            <div class="detalhe-item">
                <span>Sexo</span>
                <strong>${escaparHTML(paciente.sexo)}</strong>
            </div>

            <div class="detalhe-item">
                <span>Telefone</span>
                <strong>${escaparHTML(paciente.telefone)}</strong>
            </div>

            <div class="detalhe-item">
                <span>E-mail</span>
                <strong>${escaparHTML(paciente.email)}</strong>
            </div>

            <div class="detalhe-item">
                <span>Endereço</span>
                <strong>${escaparHTML(paciente.endereco)}</strong>
            </div>

            <div class="detalhe-item">
                <span>Usuário</span>
                <strong>${escaparHTML(paciente.usuario)}</strong>
            </div>

            <div class="detalhe-item">
                <span>Situação</span>
                <strong>${escaparHTML(paciente.status)}</strong>
            </div>

            <div class="detalhe-item">
                <span>Data do cadastro</span>
                <strong>
                    ${paciente.dataCadastro
                        ? new Date(paciente.dataCadastro).toLocaleDateString("pt-BR")
                        : "Não informado"}
                </strong>
            </div>

        `;

        // Exibe o modal de detalhes.
        modalDetalhes.hidden = false;

        document.body.style.overflow = "hidden";
    }

    // Fecha o modal de detalhes.
    function fecharDetalhes() {

        modalDetalhes.hidden = true;

        document.body.style.overflow = "";
    }


    // =====================================
    // EVENTOS DOS CARDS
    // =====================================

    // Identifica os cliques nos botões dos cards.
    listaPacientes.addEventListener("click", event => {

        // Encontra o botão clicado.
        const botao = event.target.closest("button[data-acao]");

        if (!botao) return;

        // Recupera o ID e a ação do botão.
        const id = botao.dataset.id;

        const acao = botao.dataset.acao;

        // Executa a função correspondente ao botão.
        if (acao === "detalhes") {
            visualizarDetalhes(id);
        }

        if (acao === "editar") {
            editarPaciente(id);
        }

        if (acao === "excluir") {
            excluirPaciente(id);
        }
    });


    // =====================================
    // PESQUISA E FILTROS
    // =====================================

    // Atualiza os cards enquanto o usuário digita.
    pesquisaPaciente.addEventListener("input", renderizarPacientes);

    // Atualiza os cards quando o status é alterado.
    filtroStatus.addEventListener("change", renderizarPacientes);


    // =====================================
    // MÁSCARAS
    // =====================================

    // Formata o CPF automaticamente durante a digitação.
    campos.cpf.addEventListener("input", () => {

        campos.cpf.value = formatarCPF(campos.cpf.value);
    });

    // Formata o telefone automaticamente durante a digitação.
    campos.telefone.addEventListener("input", () => {

        campos.telefone.value = formatarTelefone(
            campos.telefone.value
        );
    });


    // =====================================
    // EVENTOS DOS MODAIS
    // =====================================

    // Abre o modal ao clicar em cadastrar.
    btnAbrirCadastro.addEventListener("click", abrirCadastro);

    // Fecha o modal pelo botão de fechar.
    btnFecharModal.addEventListener("click", fecharModal);

    // Fecha o modal pelo botão cancelar.
    btnCancelarPaciente.addEventListener("click", fecharModal);

    // Fecha o modal de detalhes pelo botão de fechar.
    btnFecharDetalhes.addEventListener("click", fecharDetalhes);

    // Fecha o modal de cadastro ao clicar fora da janela.
    modalPaciente.addEventListener("click", event => {

        if (event.target === modalPaciente) {
            fecharModal();
        }
    });

    // Fecha o modal de detalhes ao clicar fora da janela.
    modalDetalhes.addEventListener("click", event => {

        if (event.target === modalDetalhes) {
            fecharDetalhes();
        }
    });

    // Permite fechar os modais pressionando a tecla ESC.
    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            if (!modalPaciente.hidden) {
                fecharModal();
            }

            if (!modalDetalhes.hidden) {
                fecharDetalhes();
            }
        }
    });


    // =====================================
    // INICIALIZAÇÃO
    // =====================================

    // Exibe os pacientes assim que a página é carregada.
    renderizarPacientes();

});
