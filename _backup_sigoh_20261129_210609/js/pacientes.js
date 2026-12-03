/* =========================================
   PACIENTES - SIGOH
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const CHAVE_STORAGE = "sigoh_pacientes";

    // ELEMENTOS DA PÁGINA
    const listaPacientes = document.getElementById("listaPacientes");
    const pacientesVazios = document.getElementById("pacientesVazios");

    const totalPacientes = document.getElementById("totalPacientes");
    const pacientesAtivos = document.getElementById("pacientesAtivos");
    const pacientesInativos = document.getElementById("pacientesInativos");

    const pesquisaPaciente = document.getElementById("pesquisaPaciente");
    const filtroStatus = document.getElementById("filtroStatus");

    // MODAL DE CADASTRO
    const modalPaciente = document.getElementById("modalPaciente");
    const formPaciente = document.getElementById("formPaciente");

    const btnAbrirCadastro = document.getElementById("btnAbrirCadastro");
    const btnFecharModal = document.getElementById("btnFecharModal");
    const btnCancelarPaciente = document.getElementById("btnCancelarPaciente");

    const tituloModalPaciente = document.getElementById("tituloModalPaciente");
    const avisoSenha = document.getElementById("avisoSenha");

    // MODAL DE DETALHES
    const modalDetalhes = document.getElementById("modalDetalhes");
    const btnFecharDetalhes = document.getElementById("btnFecharDetalhes");
    const conteudoDetalhesPaciente = document.getElementById("conteudoDetalhesPaciente");

    // CAMPOS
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

    // ESTADO DOS PACIENTES
    let pacientes = carregarPacientes();

    // =====================================
    // LOCAL STORAGE
    // =====================================

    function carregarPacientes() {

        try {
            const dados = localStorage.getItem(CHAVE_STORAGE);

            if (!dados) {
                return [];
            }

            const resultado = JSON.parse(dados);

            return Array.isArray(resultado) ? resultado : [];

        } catch (erro) {
            console.error("Erro ao carregar pacientes:", erro);
            return [];
        }
    }

    function salvarPacientes() {

        try {
            localStorage.setItem(
                CHAVE_STORAGE,
                JSON.stringify(pacientes)
            );

            return true;

        } catch (erro) {
            console.error("Erro ao salvar pacientes:", erro);
            alert("Não foi possível salvar os dados no navegador.");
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

    function formatarCPF(valor) {

        return valor
            .replace(/\D/g, "")
            .replace(/(\d{3})(\d)/, "$1.$2")
            .replace(/(\d{3})(\d)/, "$1.$2")
            .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    }

    function formatarTelefone(valor) {

        let numero = valor.replace(/\D/g, "");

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

    function obterIniciais(nome) {

        return nome
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(parte => parte[0])
            .join("")
            .toUpperCase();
    }

    function formatarData(data) {

        if (!data) return "Não informado";

        const partes = data.split("-");

        if (partes.length !== 3) return data;

        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

    // =====================================
    // VALIDAÇÕES
    // =====================================

    function validarCPF(cpf) {

        const numero = cpf.replace(/\D/g, "");

        if (numero.length !== 11 || /^(\d)\1{10}$/.test(numero)) {
            return false;
        }

        let soma = 0;

        for (let i = 0; i < 9; i++) {
            soma += Number(numero[i]) * (10 - i);
        }

        let digito = (soma * 10) % 11;

        if (digito === 10) digito = 0;

        if (digito !== Number(numero[9])) {
            return false;
        }

        soma = 0;

        for (let i = 0; i < 10; i++) {
            soma += Number(numero[i]) * (11 - i);
        }

        digito = (soma * 10) % 11;

        if (digito === 10) digito = 0;

        return digito === Number(numero[10]);
    }

    function validarDados(dados, idAtual) {

        const cpfNumerico = dados.cpf.replace(/\D/g, "");

        if (!validarCPF(dados.cpf)) {
            alert("Informe um CPF válido.");
            campos.cpf.focus();
            return false;
        }

        const cpfExistente = pacientes.some(paciente =>
            paciente.cpf.replace(/\D/g, "") === cpfNumerico &&
            paciente.id !== idAtual
        );

        if (cpfExistente) {
            alert("Já existe um paciente cadastrado com esse CPF.");
            campos.cpf.focus();
            return false;
        }

        const usuarioExistente = pacientes.some(paciente =>
            paciente.usuario.toLowerCase() === dados.usuario.toLowerCase() &&
            paciente.id !== idAtual
        );

        if (usuarioExistente) {
            alert("Esse nome de usuário já está sendo utilizado.");
            campos.usuario.focus();
            return false;
        }

        const dataNascimento = new Date(
            dados.nascimento + "T00:00:00"
        );

        if (
            Number.isNaN(dataNascimento.getTime()) ||
            dataNascimento > new Date()
        ) {
            alert("Informe uma data de nascimento válida.");
            campos.nascimento.focus();
            return false;
        }

        return true;
    }

    // =====================================
    // ATUALIZAR INDICADORES
    // =====================================

    function atualizarIndicadores() {

        const ativos = pacientes.filter(
            paciente => paciente.status === "Ativo"
        ).length;

        const inativos = pacientes.filter(
            paciente => paciente.status === "Inativo"
        ).length;

        totalPacientes.textContent = pacientes.length;
        pacientesAtivos.textContent = ativos;
        pacientesInativos.textContent = inativos;
    }

    // =====================================
    // RENDERIZAR CARDS
    // =====================================

    function renderizarPacientes() {

        const pesquisa = pesquisaPaciente.value
            .trim()
            .toLowerCase();

        const statusSelecionado = filtroStatus.value;

        const filtrados = pacientes.filter(paciente => {

            const nome = paciente.nome.toLowerCase();

            const cpf = paciente.cpf.toLowerCase();

            const correspondePesquisa =
                nome.includes(pesquisa) ||
                cpf.includes(pesquisa);

            const correspondeStatus =
                statusSelecionado === "todos" ||
                paciente.status === statusSelecionado;

            return correspondePesquisa && correspondeStatus;
        });

        listaPacientes.innerHTML = "";

        atualizarIndicadores();

        if (filtrados.length === 0) {

            pacientesVazios.hidden = false;

            return;
        }

        pacientesVazios.hidden = true;

        filtrados.forEach(paciente => {

            const card = document.createElement("article");

            card.className = "paciente-card";

            const statusClasse =
                paciente.status === "Ativo" ? "ativo" : "inativo";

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

            listaPacientes.appendChild(card);
        });
    }

    // =====================================
    // ABRIR E FECHAR MODAL
    // =====================================

    function abrirModal() {

        modalPaciente.hidden = false;

        campos.nome.focus();

        document.body.style.overflow = "hidden";
    }

    function fecharModal() {

        modalPaciente.hidden = true;

        document.body.style.overflow = "";
    }

    function abrirCadastro() {

        formPaciente.reset();

        campos.id.value = "";

        campos.status.value = "Ativo";

        campos.senha.required = true;

        tituloModalPaciente.textContent = "Cadastrar paciente";

        avisoSenha.textContent =
            "Informe uma senha para criar o acesso do paciente.";

        abrirModal();
    }

    // =====================================
    // CADASTRAR / EDITAR
    // =====================================

    formPaciente.addEventListener("submit", event => {

        event.preventDefault();

        const idAtual = campos.id.value;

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

        if (!dados.senha && !idAtual) {
            alert("Informe uma senha para cadastrar o paciente.");
            campos.senha.focus();
            return;
        }

        if (!validarDados(dados, idAtual)) {
            return;
        }

        if (idAtual) {

            const indice = pacientes.findIndex(
                paciente => paciente.id === idAtual
            );

            if (indice === -1) {
                alert("Paciente não encontrado.");
                return;
            }

            const senhaAnterior = pacientes[indice].senha;

            pacientes[indice] = {
                ...pacientes[indice],
                ...dados,
                senha: dados.senha || senhaAnterior
            };

            if (!salvarPacientes()) return;

            alert("Paciente atualizado com sucesso!");

        } else {

            const novoPaciente = {
                id: gerarId(),
                ...dados,
                dataCadastro: new Date().toISOString()
            };

            pacientes.push(novoPaciente);

            if (!salvarPacientes()) {
                pacientes.pop();
                return;
            }

            alert("Paciente cadastrado com sucesso!");
        }

        fecharModal();

        renderizarPacientes();
    });

    // =====================================
    // EDITAR PACIENTE
    // =====================================

    function editarPaciente(id) {

        const paciente = pacientes.find(
            item => item.id === id
        );

        if (!paciente) return;

        formPaciente.reset();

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

    function excluirPaciente(id) {

        const paciente = pacientes.find(
            item => item.id === id
        );

        if (!paciente) return;

        const confirmar = confirm(
            `Deseja realmente excluir o paciente ${paciente.nome}?`
        );

        if (!confirmar) return;

        const pacientesAnteriores = [...pacientes];

        pacientes = pacientes.filter(
            item => item.id !== id
        );

        if (!salvarPacientes()) {
            pacientes = pacientesAnteriores;
            return;
        }

        renderizarPacientes();

        alert("Paciente excluído com sucesso!");
    }

    // =====================================
    // VISUALIZAR DETALHES
    // =====================================

    function visualizarDetalhes(id) {

        const paciente = pacientes.find(
            item => item.id === id
        );

        if (!paciente) return;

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

        modalDetalhes.hidden = false;

        document.body.style.overflow = "hidden";
    }

    function fecharDetalhes() {

        modalDetalhes.hidden = true;

        document.body.style.overflow = "";
    }

    // =====================================
    // EVENTOS DOS CARDS
    // =====================================

    listaPacientes.addEventListener("click", event => {

        const botao = event.target.closest("button[data-acao]");

        if (!botao) return;

        const id = botao.dataset.id;

        const acao = botao.dataset.acao;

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

    pesquisaPaciente.addEventListener("input", renderizarPacientes);

    filtroStatus.addEventListener("change", renderizarPacientes);

    // =====================================
    // MÁSCARAS
    // =====================================

    campos.cpf.addEventListener("input", () => {

        campos.cpf.value = formatarCPF(campos.cpf.value);
    });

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

    btnCancelarPaciente.addEventListener("click", fecharModal);

    btnFecharDetalhes.addEventListener("click", fecharDetalhes);

    modalPaciente.addEventListener("click", event => {

        if (event.target === modalPaciente) {
            fecharModal();
        }
    });

    modalDetalhes.addEventListener("click", event => {

        if (event.target === modalDetalhes) {
            fecharDetalhes();
        }
    });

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

    renderizarPacientes();

});