document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // DADOS DEMONSTRATIVOS DO MÉDICO E PACIENTE
    // ==========================================

    const medicoDemonstrativo = {
        nome: "Dr. Carlos Ribeiro",
        crm: "54321",
        especialidade: "Ortopedista"
    };

    const pacienteDemonstrativo = {
        nome: "Ana Paula Mendonça",
        idade: 42,
        sexo: "Feminino",
        convenio: "Unimed Nacional",
        consulta: "#2024-08-0047"
    };

    // Médico e paciente do atendimento atual.
    // Mudam quando outra consulta é escolhida.
    let medico = medicoDemonstrativo;
    let paciente = pacienteDemonstrativo;

    // ==========================================
    // CHAVES DO LOCALSTORAGE
    // ==========================================

    const CHAVE_SOLICITACOES = "sigoh_solicitacoes_exames";
    const CHAVE_EXAMES_FISICOS = "sigoh_exames_fisicos";

    // ==========================================
    // CATÁLOGO
    // ==========================================

    const exames = [
        {
            nome: "Raio-X",
            descricao: "Radiografia para avaliação óssea e articular."
        },
        {
            nome: "Ressonância Magnética",
            descricao: "Avaliação detalhada de tecidos e articulações."
        },
        {
            nome: "Tomografia Computadorizada",
            descricao: "Imagens detalhadas das estruturas anatômicas."
        },
        {
            nome: "Ultrassonografia",
            descricao: "Avaliação de tecidos moles e estruturas."
        },
        {
            nome: "Hemograma",
            descricao: "Avaliação geral das células sanguíneas."
        },
        {
            nome: "Densitometria Óssea",
            descricao: "Avaliação da densidade mineral óssea."
        },
        {
            nome: "Eletrocardiograma",
            descricao: "Registro da atividade elétrica cardíaca."
        },
        {
            nome: "Exames Laboratoriais",
            descricao: "Exames laboratoriais complementares."
        }
    ];

    let examesSelecionados = [];

    // Código da solicitação em edição (null = nova solicitação)
    let codigoEmEdicao = null;

    // ==========================================
    // ELEMENTOS
    // ==========================================

    const peso = document.getElementById("peso");
    const altura = document.getElementById("altura");
    const imc = document.getElementById("imc");

    const pressao = document.getElementById("pressao");
    const frequencia = document.getElementById("frequencia");

    const segmento = document.getElementById("segmento");
    const mobilidade = document.getElementById("mobilidade");
    const inspecao = document.getElementById("inspecao");
    const testes = document.getElementById("testes");
    const forca = document.getElementById("forca");
    const dor = document.getElementById("dor");

    const buscarExame = document.getElementById("buscarExame");
    const catalogoExames = document.getElementById("catalogoExames");
    const contadorExames = document.getElementById("contadorExames");

    const justificativa = document.getElementById("justificativa");
    const observacoesExames = document.getElementById("observacoesExames");

    const resultado = document.getElementById("resultado");

    const consultaExame = document.getElementById("consultaExame");

    const avisoEdicao = document.getElementById("avisoEdicao");
    const btnSolicitar = document.getElementById("solicitarExames");
    const btnLimparSolicitacao =
        document.getElementById("limparSolicitacao");

    const modalVerExame = document.getElementById("modalVerExame");
    const conteudoVerExame = document.getElementById("conteudoVerExame");

    const listaSolicitacoes =
        document.getElementById("listaSolicitacoesMedico");

    const solicitacoesVazias =
        document.getElementById("solicitacoesVazias");

    // ==========================================
    // LOCALSTORAGE
    // ==========================================

    function obterDados(chave) {

        try {
            return JSON.parse(localStorage.getItem(chave)) || [];
        } catch (erro) {
            console.error("Erro ao ler dados:", erro);
            return [];
        }

    }

    function salvarDados(chave, dados) {

        localStorage.setItem(
            chave,
            JSON.stringify(dados)
        );

    }

    // ==========================================
    // CONEXÃO COM AS CONSULTAS
    // ==========================================

    // Coloca na lista o atendimento demonstrativo
    // e as consultas que não foram canceladas
    function preencherConsultas() {

        consultaExame.add(new Option(
            `Demonstração - ${pacienteDemonstrativo.nome}`,
            pacienteDemonstrativo.consulta
        ));

        SIGOH.consultas()
            .filter(consulta => !SIGOH.foiCancelada(consulta))
            .forEach(consulta => consultaExame.add(new Option(
                `${SIGOH.nomePaciente(consulta)} - ` +
                `${SIGOH.formatarData(consulta.data)} às ${consulta.horario} - ` +
                SIGOH.nomeMedico(consulta),
                consulta.codigo
            )));

    }

    // Calcula a idade pela data de nascimento
    function calcularIdade(nascimento) {

        const [ano, mes, dia] = nascimento.split("-").map(Number);
        const hoje = new Date();

        let idade = hoje.getFullYear() - ano;

        // Diminui 1 se a pessoa ainda não fez aniversário este ano
        if (
            hoje.getMonth() + 1 < mes ||
            (hoje.getMonth() + 1 === mes && hoje.getDate() < dia)
        ) {
            idade--;
        }

        return idade;

    }

    // Define o médico e o paciente do atendimento.
    // "exame" só é enviado na edição. Ele é usado quando
    // a consulta do exame foi excluída.
    function mostrarAtendimento(codigoConsulta, exame = null) {

        const consulta = SIGOH.consultas()
            .find(item => item.codigo === codigoConsulta);

        let status = "Em Atendimento";

        if (consulta || (exame && codigoConsulta !== pacienteDemonstrativo.consulta)) {

            const origem = consulta || exame;
            const cadastro = SIGOH.buscarPaciente(origem);

            medico = {
                id: origem.medicoId || null,
                nome: SIGOH.nomeMedico(origem),
                crm: origem.crm,
                especialidade: origem.especialidade
            };

            paciente = {
                id: origem.pacienteId || null,
                nome: SIGOH.nomePaciente(origem),
                idade: cadastro?.nascimento
                    ? calcularIdade(cadastro.nascimento)
                    : null,
                sexo: cadastro?.sexo,
                convenio: "Não informado",
                consulta: codigoConsulta
            };

            status = consulta ? consulta.status : "Consulta excluída";

        } else {

            medico = medicoDemonstrativo;
            paciente = pacienteDemonstrativo;

        }

        const mostrar = (id, texto) => {
            document.getElementById(id).textContent = texto;
        };

        mostrar("nomePaciente", paciente.nome);
        mostrar("dadosPaciente", paciente.sexo
            ? `${paciente.idade} anos • ${paciente.sexo}`
            : "Sem cadastro completo"
        );
        mostrar("convenioPaciente", paciente.convenio);
        mostrar("codigoConsulta", paciente.consulta);
        mostrar("statusConsulta", status);

        mostrar("nomeMedicoAtual", medico.nome);
        mostrar("dadosMedicoAtual",
            `Médico • ${medico.especialidade} • CRM ${medico.crm}`
        );
        mostrar("avatarMedico", medico.nome
            .replace(/^Dra?\.?\s+/i, "") // Retira "Dr." ou "Dra."
            .split(/\s+/)
            .slice(0, 2)
            .map(parte => parte[0])
            .join("")
            .toUpperCase()
        );

    }

    // Limpa os campos para não misturar dados de pacientes diferentes
    consultaExame.addEventListener("change", () => {

        mostrarAtendimento(consultaExame.value);
        limparSolicitacao();
        preencherExameFisico({});

    });

    // ==========================================
    // CALCULAR IMC
    // ==========================================

    function calcularIMC() {

        const pesoValor = Number(peso.value);
        const alturaValor = Number(altura.value);

        if (pesoValor > 0 && alturaValor > 0) {

            imc.value = (
                pesoValor / (alturaValor * alturaValor)
            ).toFixed(2);

        } else {

            imc.value = "";

        }

    }

    peso.addEventListener("input", calcularIMC);
    altura.addEventListener("input", calcularIMC);

    // ==========================================
    // RENDERIZAR CATÁLOGO
    // ==========================================

    function renderizarCatalogo(filtro = "") {

        catalogoExames.innerHTML = "";

        const encontrados = exames.filter(exame =>
            exame.nome.toLowerCase().includes(filtro.toLowerCase())
        );

        if (encontrados.length === 0) {

            catalogoExames.innerHTML = `
                <p class="mensagem-vazia">
                    Nenhum exame encontrado.
                </p>
            `;

            return;

        }

        encontrados.forEach(exame => {

            const selecionado =
                examesSelecionados.includes(exame.nome);

            const item = document.createElement("label");

            item.className =
                "exame-opcao" +
                (selecionado ? " selecionado" : "");

            item.innerHTML = `
                <input
                    type="checkbox"
                    ${selecionado ? "checked" : ""}
                >

                <div>
                    <strong>${exame.nome}</strong>
                    <small>${exame.descricao}</small>
                </div>
            `;

            const checkbox = item.querySelector("input");

            checkbox.addEventListener("change", () => {

                if (checkbox.checked) {

                    if (!examesSelecionados.includes(exame.nome)) {
                        examesSelecionados.push(exame.nome);
                    }

                } else {

                    examesSelecionados =
                        examesSelecionados.filter(
                            nome => nome !== exame.nome
                        );

                }

                item.classList.toggle(
                    "selecionado",
                    checkbox.checked
                );

                atualizarContador();

            });

            catalogoExames.appendChild(item);

        });

        atualizarContador();

    }

    // ==========================================
    // CONTADOR
    // ==========================================

    function atualizarContador() {

        contadorExames.textContent =
            examesSelecionados.length;

    }

    // ==========================================
    // BUSCAR EXAMES
    // ==========================================

    buscarExame.addEventListener("input", () => {

        renderizarCatalogo(buscarExame.value);

    });

    // ==========================================
    // LIMPAR SELEÇÃO
    // ==========================================

    function limparSolicitacao() {

        examesSelecionados = [];

        justificativa.value = "";
        observacoesExames.value = "";
        resultado.value = "";
        buscarExame.value = "";

        renderizarCatalogo();

    }

    // Durante a edição, este botão funciona como "Cancelar Edição"
    btnLimparSolicitacao.addEventListener("click", () => {

        if (codigoEmEdicao) {
            sairDaEdicao();
        } else {
            limparSolicitacao();
        }

    });

    // ==========================================
    // ENVIAR SOLICITAÇÃO
    // ==========================================

    document
        .getElementById("solicitarExames")
        .addEventListener("click", () => {

            if (examesSelecionados.length === 0) {

                alert("Selecione pelo menos um exame.");

                return;

            }

            if (!justificativa.value.trim()) {

                alert("Informe a justificativa clínica.");

                justificativa.focus();

                return;

            }

            // Se estiver editando, atualiza a solicitação existente
            if (codigoEmEdicao) {

                const atualizou = atualizarSolicitacao(codigoEmEdicao, {
                    exames: [...examesSelecionados],
                    justificativa: justificativa.value.trim(),
                    observacoes: observacoesExames.value.trim(),
                    resultado: resultado.value.trim(),
                    exameFisico: lerExameFisico()
                });

                sairDaEdicao();

                alert(atualizou
                    ? "Exame atualizado com sucesso!"
                    : "Exame não encontrado."
                );

                return;

            }

            const agora = new Date();

            const codigo =
                "EX-" +
                agora.getFullYear() +
                "-" +
                String(agora.getTime()).slice(-6);

            const solicitacao = {

                codigo: codigo,
                id: codigo,

                pacienteId: paciente.id || null,
                paciente: paciente.nome,
                pacienteNome: paciente.nome,

                consulta: paciente.consulta,
                consultaCodigo: paciente.consulta,

                medicoId: medico.id || null,
                medico: medico.nome,
                crm: medico.crm,
                especialidade: medico.especialidade,

                exames: [...examesSelecionados],

                data: SIGOH.hoje(),

                dataSolicitacao: SIGOH.hoje(),

                status: "Pendente",

                justificativa: justificativa.value.trim(),

                observacoes: observacoesExames.value.trim(),

                resultado: resultado.value.trim(),

                // Guarda o exame físico junto da solicitação
                exameFisico: exameFisicoPreenchido()
                    ? lerExameFisico()
                    : null

            };

            const lista = obterDados(CHAVE_SOLICITACOES);

            lista.unshift(solicitacao);

            salvarDados(CHAVE_SOLICITACOES, lista);

            alert(
                "Solicitação enviada com sucesso!\n\n" +
                "Código: " + codigo
            );

            limparSolicitacao();
            renderizarSolicitacoes();

        });

    // ==========================================
    // LISTAR SOLICITAÇÕES
    // ==========================================

    function renderizarSolicitacoes() {

        const lista = obterDados(CHAVE_SOLICITACOES);

        listaSolicitacoes.innerHTML = "";

        if (lista.length === 0) {

            solicitacoesVazias.style.display = "block";

            return;

        }

        solicitacoesVazias.style.display = "none";

        lista.forEach(solicitacao => {

            const tr = document.createElement("tr");

            const examesTexto = Array.isArray(solicitacao.exames)
                ? solicitacao.exames.join(", ")
                : solicitacao.exames || "—";

            const data =
                solicitacao.data ||
                solicitacao.dataSolicitacao ||
                "";

            tr.innerHTML = `
                <td>
                    ${solicitacao.codigo || solicitacao.id || "—"}
                </td>

                <td>
                    ${SIGOH.escapar(SIGOH.nomePaciente(solicitacao))}
                </td>

                <td>
                    ${examesTexto}
                </td>

                <td>
                    ${formatarData(data)}
                </td>

                <td>
                    <select
                        class="status-badge ${
                            normalizarStatus(solicitacao.status)
                        }"
                        data-codigo="${codigoDe(solicitacao)}"
                        aria-label="Status do exame"
                    >
                        ${opcoesStatus(solicitacao.status)}
                    </select>
                </td>

                <td>
                    <div class="exame-acoes">
                        <button type="button" data-acao="ver"
                            data-codigo="${codigoDe(solicitacao)}">Ver</button>
                        <button type="button" data-acao="editar"
                            data-codigo="${codigoDe(solicitacao)}">Editar</button>
                        <button type="button" data-acao="excluir"
                            class="acao-excluir"
                            data-codigo="${codigoDe(solicitacao)}">Excluir</button>
                    </div>
                </td>
            `;

            listaSolicitacoes.appendChild(tr);

        });

    }

    // ==========================================
    // FORMATAR DATA
    // ==========================================

    function formatarData(data) {

        if (!data) return "—";

        const partes = data.split("-");

        if (partes.length === 3) {

            return `${partes[2]}/${partes[1]}/${partes[0]}`;

        }

        return data;

    }

    // ==========================================
    // STATUS
    // ==========================================

    function normalizarStatus(status) {

        if (!status) return "";

        const texto = status.toLowerCase();

        if (
            texto.includes("conclu") ||
            texto.includes("realizado")
        ) {
            return "concluido";
        }

        if (texto.includes("cancel")) return "cancelado";
        if (texto.includes("agend")) return "agendado";

        return "";

    }

    // Monta as opções de status e deixa a atual selecionada
    function opcoesStatus(statusAtual) {

        return ["Pendente", "Agendado", "Concluído", "Cancelado"]
            .map(status => `
                <option ${status === statusAtual ? "selected" : ""}>
                    ${status}
                </option>
            `).join("");

    }

    // ==========================================
    // VER, EDITAR, EXCLUIR E MUDAR STATUS
    // ==========================================

    function codigoDe(solicitacao) {

        return solicitacao.codigo || solicitacao.id;

    }

    function localizarSolicitacao(codigo) {

        return obterDados(CHAVE_SOLICITACOES)
            .find(item => codigoDe(item) === codigo);

    }

    // Altera somente os campos recebidos em "alteracoes"
    function atualizarSolicitacao(codigo, alteracoes) {

        const lista = obterDados(CHAVE_SOLICITACOES);
        const solicitacao = lista.find(item => codigoDe(item) === codigo);

        if (!solicitacao) return false;

        Object.assign(solicitacao, alteracoes);

        salvarDados(CHAVE_SOLICITACOES, lista);
        renderizarSolicitacoes();

        return true;

    }

    // VER
    function verSolicitacao(solicitacao) {

        conteudoVerExame.innerHTML = `
            <p><strong>Código:</strong>
                ${escaparTextoExame(codigoDe(solicitacao))}</p>
            <p><strong>Paciente:</strong>
                ${escaparTextoExame(SIGOH.nomePaciente(solicitacao))}</p>
            <p><strong>Consulta:</strong>
                ${escaparTextoExame(solicitacao.consulta)}</p>
            <p><strong>Médico responsável:</strong>
                ${escaparTextoExame(SIGOH.nomeMedico(solicitacao))}</p>
            <p><strong>Exames:</strong>
                ${escaparTextoExame(
                    [].concat(solicitacao.exames || []).join(", ")
                )}</p>
            <p><strong>Data:</strong>
                ${formatarData(solicitacao.data)}</p>
            <p><strong>Status:</strong>
                ${escaparTextoExame(solicitacao.status || "Pendente")}</p>
            <p><strong>Observações:</strong>
                ${escaparTextoExame(
                    solicitacao.observacoes || "Nenhuma observação registrada."
                )}</p>

            ${montarDetalhesExame(solicitacao, true)}
        `;

        modalVerExame.hidden = false;

    }

    function fecharVerExame() {

        modalVerExame.hidden = true;

    }

    document
        .getElementById("btnFecharVerExame")
        .addEventListener("click", fecharVerExame);

    modalVerExame.addEventListener("click", evento => {

        if (evento.target === modalVerExame) fecharVerExame();

    });

    document.addEventListener("keydown", evento => {

        if (evento.key === "Escape") fecharVerExame();

    });

    // EDITAR: carrega os dados no formulário da própria página
    function editarSolicitacao(solicitacao) {

        codigoEmEdicao = codigoDe(solicitacao);

        examesSelecionados = [].concat(solicitacao.exames || []);
        justificativa.value = solicitacao.justificativa || "";
        observacoesExames.value = solicitacao.observacoes || "";
        resultado.value = solicitacao.resultado || "";
        buscarExame.value = "";

        preencherExameFisico(buscarExameFisico(solicitacao));
        renderizarCatalogo();

        // Mostra a consulta do exame e impede a troca durante a edição
        consultaExame.value = solicitacao.consulta;
        consultaExame.disabled = true;
        mostrarAtendimento(solicitacao.consulta, solicitacao);

        avisoEdicao.textContent =
            `Editando o exame ${codigoEmEdicao}. ` +
            'Ao terminar, clique em "Salvar Alterações".';
        avisoEdicao.hidden = false;

        btnSolicitar.textContent = "Salvar Alterações";
        btnLimparSolicitacao.textContent = "Cancelar Edição";

        avisoEdicao.scrollIntoView({ behavior: "smooth", block: "center" });

    }

    function sairDaEdicao() {

        codigoEmEdicao = null;

        limparSolicitacao();
        preencherExameFisico({});

        // Se a consulta não está mais na lista, volta para a demonstração
        consultaExame.disabled = false;

        if (consultaExame.selectedIndex === -1) {
            consultaExame.value = pacienteDemonstrativo.consulta;
        }

        mostrarAtendimento(consultaExame.value);

        avisoEdicao.hidden = true;

        btnSolicitar.textContent = "Enviar Solicitação";
        btnLimparSolicitacao.textContent = "Limpar Seleção";

    }

    // EXCLUIR
    function excluirSolicitacao(codigo) {

        if (!confirm(`Deseja realmente excluir o exame ${codigo}?`)) return;

        salvarDados(
            CHAVE_SOLICITACOES,
            obterDados(CHAVE_SOLICITACOES)
                .filter(item => codigoDe(item) !== codigo)
        );

        if (codigoEmEdicao === codigo) sairDaEdicao();

        renderizarSolicitacoes();

        alert("Exame excluído com sucesso!");

    }

    // Cliques nos botões da tabela
    listaSolicitacoes.addEventListener("click", evento => {

        const botao = evento.target.closest("button[data-acao]");

        if (!botao) return;

        const { acao, codigo } = botao.dataset;
        const solicitacao = localizarSolicitacao(codigo);

        if (!solicitacao) {
            alert("Exame não encontrado.");
            renderizarSolicitacoes();
            return;
        }

        if (acao === "ver") verSolicitacao(solicitacao);
        if (acao === "editar") editarSolicitacao(solicitacao);
        if (acao === "excluir") excluirSolicitacao(codigo);

    });

    // MUDAR STATUS: salva assim que o médico escolhe a opção
    listaSolicitacoes.addEventListener("change", evento => {

        const campo = evento.target.closest("select[data-codigo]");

        if (!campo) return;

        atualizarSolicitacao(campo.dataset.codigo, {
            status: campo.value
        });

    });

    // ==========================================
    // SALVAR EXAME FÍSICO
    // ==========================================

    // Lê os campos do exame físico
    function lerExameFisico() {

        return {

            sinaisVitais: {

                peso: peso.value || null,

                altura: altura.value || null,

                imc: imc.value || null,

                pressao: pressao.value || null,

                frequenciaCardiaca: frequencia.value || null

            },

            avaliacao: {

                dor: dor.value.trim(),

                segmento: segmento.value,

                mobilidade: mobilidade.value,

                inspecao: inspecao.value,

                testes: testes.value,

                forca: forca.value

            }

        };

    }

    // Verifica se pelo menos um campo foi preenchido
    function exameFisicoPreenchido() {

        const { sinaisVitais, avaliacao } = lerExameFisico();

        return [
            ...Object.values(sinaisVitais),
            ...Object.values(avaliacao)
        ].some(Boolean);

    }

    // Preenche os campos. Com um objeto vazio ({}), limpa todos.
    function preencherExameFisico({ sinaisVitais = {}, avaliacao = {} }) {

        peso.value = sinaisVitais.peso || "";
        altura.value = sinaisVitais.altura || "";
        imc.value = sinaisVitais.imc || "";

        pressao.value = sinaisVitais.pressao || "";
        frequencia.value = sinaisVitais.frequenciaCardiaca || "";

        dor.value = avaliacao.dor || "";
        segmento.value = avaliacao.segmento || "";
        mobilidade.value = avaliacao.mobilidade || "";
        inspecao.value = avaliacao.inspecao || "";
        testes.value = avaliacao.testes || "";
        forca.value = avaliacao.forca || "";

    }

    document
        .getElementById("salvarExameFisico")
        .addEventListener("click", () => {

            // Durante a edição, salva no exame que está sendo editado
            if (codigoEmEdicao) {

                const atualizou = atualizarSolicitacao(codigoEmEdicao, {
                    exameFisico: lerExameFisico()
                });

                alert(atualizou
                    ? "Exame físico atualizado com sucesso!"
                    : "Exame não encontrado."
                );

                return;

            }

            const registro = {

                id: "EF-" + Date.now(),

                paciente: paciente.nome,

                consulta: paciente.consulta,

                medico: medico.nome,

                crm: medico.crm,

                data: SIGOH.hoje(),

                ...lerExameFisico()

            };

            const lista = obterDados(CHAVE_EXAMES_FISICOS);

            lista.unshift(registro);

            salvarDados(CHAVE_EXAMES_FISICOS, lista);

            alert("Exame físico salvo com sucesso!");

        });

    // ==========================================
    // LIMPAR EXAME FÍSICO
    // ==========================================

    document
        .getElementById("limparExameFisico")
        .addEventListener("click", () => {

            preencherExameFisico({});

        });

    // ==========================================
    // INICIALIZAÇÃO
    // ==========================================

    preencherConsultas();

    mostrarAtendimento(consultaExame.value);

    renderizarCatalogo();

    renderizarSolicitacoes();

});