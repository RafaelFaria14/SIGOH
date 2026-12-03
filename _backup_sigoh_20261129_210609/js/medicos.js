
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

            alert("Já existe um médico cadastrado com esse CRM e UF.");

            campos.crm.focus();

            return false;
        }

        if (!/^\d+$/.test(dados.crm)) {

            alert("O CRM deve conter apenas números.");

            campos.crm.focus();

            return false;
        }

        const emailExistente = medicos.some(medico =>

            medico.email.toLowerCase() === dados.email.toLowerCase() &&
            medico.id !== idAtual
        );

        if (emailExistente) {

            alert("Esse e-mail já está cadastrado.");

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

            alert("Preencha todos os campos obrigatórios.");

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
                alert("Médico não encontrado.");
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

            alert("Médico atualizado com sucesso!");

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

            alert("Médico cadastrado com sucesso!");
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

    function excluirMedico(id) {

        const medico = medicos.find(
            item => item.id === id
        );

        if (!medico) return;

        const confirmar = confirm(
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

        alert("Médico excluído com sucesso!");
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
