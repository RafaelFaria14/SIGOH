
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

            alert("Não foi possível salvar os dados no navegador.");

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

            alert("Informe um CPF com 11 dígitos.");

            campos.cpf.focus();

            return false;
        }

        // Verifica se outro paciente já utiliza esse CPF.
        const cpfExistente = pacientes.some(paciente =>
            paciente.cpf.replace(/\D/g, "") === cpfNumerico &&
            paciente.id !== idAtual
        );

        if (cpfExistente) {

            alert("Já existe um paciente cadastrado com esse CPF.");

            campos.cpf.focus();

            return false;
        }

        // Verifica se o nome de usuário já está sendo utilizado.
        const usuarioExistente = pacientes.some(paciente =>
            paciente.usuario.toLowerCase() === dados.usuario.toLowerCase() &&
            paciente.id !== idAtual
        );

        if (usuarioExistente) {

            alert("Esse nome de usuário já está sendo utilizado.");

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

            alert("Informe uma data de nascimento válida.");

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

            alert("Informe uma senha para cadastrar o paciente.");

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

                alert("Paciente não encontrado.");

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

            alert("Paciente atualizado com sucesso!");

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

            alert("Paciente cadastrado com sucesso!");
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
    function excluirPaciente(id) {

        const paciente = pacientes.find(
            item => item.id === id
        );

        if (!paciente) return;

        // Pede confirmação antes de excluir.
        const confirmar = confirm(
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

        alert("Paciente excluído com sucesso!");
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
