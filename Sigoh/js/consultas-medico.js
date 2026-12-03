



// Espera o HTML carregar para os campos e botões já existirem.
// Tudo aqui dentro vale só neste arquivo.
document.addEventListener("DOMContentLoaded", () => {
    // MESMA CHAVE UTILIZADA PELO MÓDULO DO PACIENTE (consulta.js).
    // É ela que faz o médico ver as consultas marcadas pelo paciente.
    const CHAVE = "sigoh_consultas_paciente";

    // null = nenhum médico acessou ainda. Recebe o CRM ao acessar a agenda.
    let medicoAtual = null;

    // let porque a lista é lida de novo do localStorage (atualizarDados).
    // Dá para chamar antes de a função aparecer: function tem hoisting.
    let consultas = carregarConsultas();

    // Atalho para document.getElementById (não é jQuery)
    const $ = id => document.getElementById(id);

    // ARMAZENAMENTO

    function carregarConsultas() {
        try {
            const dados = JSON.parse(localStorage.getItem(CHAVE));
            return Array.isArray(dados) ? dados : [];
        } catch (erro) {
            console.error("Erro ao carregar consultas:", erro);
            return [];
        }
    }

    function salvar() {
        localStorage.setItem(CHAVE, JSON.stringify(consultas));
    }

    function atualizarDados() {
        consultas = carregarConsultas();
    }

    // FUNÇÕES AUXILIARES

    // Proteção contra XSS: troca < > & " ' por entidades HTML.
    // Assim, um nome como "<b>Maria</b>" aparece como texto,
    // e não vira código, porque a tabela usa innerHTML.
    // O objeto entre ( ) é a tabela de troca de cada caractere.
    function escaparHTML(valor) {
        return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[caractere]);
    }

    // Busca no cadastro (pacientes.html) o paciente vinculado à consulta
    function pacienteCadastrado(consulta) {
        if (!consulta.pacienteId) return null;

        try {
            const pacientes =
                JSON.parse(localStorage.getItem("sigoh_pacientes")) || [];

            return pacientes.find(p => p.id === consulta.pacienteId);
        } catch (erro) {
            console.error("Erro ao carregar pacientes:", erro);
            return null;
        }
    }

    // PESQUISA: deixa o texto sem acentos e em minúsculas,
    // para "jose" achar "José". Não muda o que está salvo.
    function normalizarTexto(texto) {
        return String(texto ?? "")
            .normalize("NFD")                 // separa a letra do acento (é = e + ´)
            .replace(/[\u0300-\u036f]/g, "")  // apaga os acentos separados
            .toLowerCase()                    // tudo minúsculo
            .trim();                          // tira espaços do começo e do fim
    }

    // Se o paciente foi excluído do cadastro, usa o nome salvo na consulta
    function pacienteNome(consulta) {
        return pacienteCadastrado(consulta)?.nome ||
            consulta.paciente || "Paciente demonstrativo";
    }

    function formatarData(data) {
        if (!data) return "Não informada";

        const [ano, mes, dia] = data.split("-");
        return `${dia}/${mes}/${ano}`;
    }

    function statusClasse(status) {
        const classes = {
            "Pendente": "status-agendada",
            "Agendada": "status-agendada",
            "Confirmada": "status-confirmada",
            "Em atendimento": "status-andamento",
            "Realizada": "status-concluida",
            "Concluída": "status-concluida",
            "Cancelada": "status-cancelada",
            "Cancelamento solicitado": "status-cancelada"
        };

        return classes[status] || "status-agendada";
    }

    function localizarConsulta(codigo) {
        return consultas.find(c => String(c.codigo) === String(codigo));
    }

    // ACESSO DO MÉDICO

    $("form-acesso").addEventListener("submit", evento => {
        evento.preventDefault();

        // Usa só os números do CRM. Assim, "14067-GO" vira "14067"
        // e a UF não aparece repetida (14067-GO-GO).
        const crm = $("crm-medico").value.replace(/\D/g, "");
        const uf = $("uf-medico").value;

        if (!crm || !uf) {
            alert("Informe o CRM (números) e a UF.");
            return;
        }

        medicoAtual = {
            crm,
            uf,
            crmCompleto: `${crm}-${uf}`
        };

        atualizarDados();

        $("identificacao-medico").textContent =
            `Médico: CRM ${medicoAtual.crmCompleto}`;

        // Troca de tela: esconde o acesso pelo CRM e mostra a agenda
        $("tela-acesso").hidden = true;
        $("tela-agenda").hidden = false;

        renderizarConsultas();
    });

    $("btn-sair-medico").addEventListener("click", () => {
        medicoAtual = null;

        $("form-acesso").reset();
        $("pesquisa-consultas").value = "";
        // Volta para a tela de acesso
        $("tela-agenda").hidden = true;
        $("tela-acesso").hidden = false;
    });

    // LISTAGEM SEM FILTROS

    // LISTAR CONSULTAS

   
function renderizarConsultas() {
    atualizarDados();

    if (!medicoAtual) return;

    // PESQUISA: mostra só as consultas em que o nome do paciente
    // ou o código contém o texto digitado. Vazio = mostra todas.
    const termo = normalizarTexto($("pesquisa-consultas").value);

    // A agenda demonstrativa exibe todas as consultas cadastradas.
    // [...consultas] faz uma cópia, para o sort não mudar a lista original.
    // (O filter também já cria uma lista nova, então é uma garantia a mais.)
    const lista = [...consultas]
        // PESQUISA: fica a consulta cujo nome OU código contém o termo
        .filter(consulta =>
            normalizarTexto(pacienteNome(consulta)).includes(termo) ||
            normalizarTexto(consulta.codigo).includes(termo)
        )
        // Ordena por data e horário (a mais antiga primeiro).
        // "2026-12-05" + "09:00" vira "2026-12-0509:00", fácil de comparar.
        // localeCompare: negativo = a vem antes, positivo = b vem antes.
        // || "" evita erro se faltar data ou horário.
        .sort((a, b) =>
        ((a.data || "") + (a.horario || "")).localeCompare(
            (b.data || "") + (b.horario || "")
        )
    );

    const tabela = $("lista-consultas");
    // A mensagem de nenhuma consulta só aparece com a lista vazia
    $("mensagem-vazia").hidden = lista.length > 0;

    tabela.innerHTML = lista.map(consulta => `
        <tr>
            <td>${escaparHTML(pacienteNome(consulta))}</td>
            <td>${formatarData(consulta.data)}</td>
            <td>${escaparHTML(consulta.horario)}</td>
            <td>${escaparHTML(consulta.especialidade)}</td>
            <td>
                <!-- STATUS: lista de opções. A classe status-... dá a cor
                     do status atual. Ao escolher outra opção, o evento
                     "change" salva o novo status (ver ALTERAR STATUS). -->
                <select class="status status-select ${statusClasse(consulta.status)}"
                    data-codigo="${escaparHTML(consulta.codigo)}"
                    aria-label="Mudar o status da consulta">
                    ${opcoesStatus(consulta.status)}
                </select>
            </td>
            <td>
                <!-- AÇÕES: data-acao diz o que fazer e data-codigo diz qual
                     consulta. Um só evento trata os cliques (ver EVENTOS DOS BOTÕES). -->
                <div class="acoes">
                    <button class="btn btn-secundario" data-acao="editar"
                        data-codigo="${escaparHTML(consulta.codigo)}">Editar</button>
                    <button class="btn btn-azul" data-acao="atender"
                        data-codigo="${escaparHTML(consulta.codigo)}">Atender</button>
                    <button class="btn btn-perigo" data-acao="excluir"
                        data-codigo="${escaparHTML(consulta.codigo)}">Excluir</button>
                </div>
            </td>
        </tr>
    `).join(""); // junta todas as linhas da tabela em um texto só
}

    // EVENTOS DOS BOTÕES

    // Um só evento na tabela cuida dos botões Editar, Atender e Excluir
    // de todas as linhas (delegação de eventos). Funciona mesmo depois
    // que a tabela é montada de novo pelo innerHTML.
    $("lista-consultas").addEventListener("click", evento => {
        // Procura o botão clicado (ou o botão em volta do que foi clicado)
        const botao = evento.target.closest("button[data-acao]");

        // O clique não foi em um botão de ação
        if (!botao) return;

        // Lê de novo o localStorage: o paciente pode ter mudado algo em outra aba
        atualizarDados();

        // data-codigo do botão diz qual consulta usar
        const consulta = localizarConsulta(botao.dataset.codigo);

        // A consulta pode ter sido excluída em outra aba
        if (!consulta) {
            alert("Consulta não encontrada.");
            renderizarConsultas();
            return;
        }

        // data-acao do botão diz o que fazer
        const acao = botao.dataset.acao;

        if (acao === "editar") abrirEdicao(consulta);
        if (acao === "atender") abrirAtendimento(consulta);
        if (acao === "excluir") excluirConsulta(consulta);
    });

    // EDITAR CONSULTA

    function abrirEdicao(consulta) {
        $("editar-id").value = consulta.codigo;
        $("editar-paciente").value = pacienteNome(consulta);
        // O nome de paciente cadastrado só é alterado na tela Pacientes
        $("editar-paciente").readOnly = Boolean(pacienteCadastrado(consulta));
        $("editar-data").value = consulta.data;
        $("editar-horario").value = consulta.horario;
        $("editar-especialidade").value = consulta.especialidade;
        $("editar-status").value = consulta.status;
        $("editar-observacao").value = consulta.observacao || "";

        abrirModal("modal-editar");
    }

    // Botão "Salvar alterações" da janela de edição
    $("form-editar").addEventListener("submit", evento => {
        // Impede o navegador de recarregar a página
        evento.preventDefault();

        // Lê de novo o localStorage antes de alterar (pode ter mudado em outra aba)
        atualizarDados();

        // O código da consulta fica guardado em um campo escondido (editar-id),
        // preenchido quando a janela foi aberta (abrirEdicao)
        const consulta = localizarConsulta($("editar-id").value);

        if (!consulta) {
            alert("Consulta não encontrada.");
            return;
        }

        // Altera o objeto da consulta com o que está nos campos.
        // trim() tira espaços do começo e do fim dos textos.
        // Obs.: aqui não há conferência de horário ocupado.
        consulta.paciente = $("editar-paciente").value.trim();
        consulta.data = $("editar-data").value;
        consulta.horario = $("editar-horario").value;
        consulta.especialidade = $("editar-especialidade").value.trim();
        consulta.status = $("editar-status").value;
        consulta.observacao = $("editar-observacao").value.trim();

        // Salva no localStorage, fecha a janela e atualiza a tabela.
        // A tela do paciente também passa a mostrar a mudança.
        salvar();
        fecharModal("modal-editar");
        renderizarConsultas();

        alert("Consulta atualizada com sucesso!");
    });

    // ALTERAR STATUS

    const opcoesDeStatus = [
        "Pendente",
        "Confirmada",
        "Em atendimento",
        "Realizada",
        "Cancelada",
        "Cancelamento solicitado"
    ];

    // Monta as opções da lista e deixa selecionado o status atual.
    // = "Pendente": valor usado quando a consulta não tem status.
    function opcoesStatus(statusAtual = "Pendente") {
        // Status antigo, fora da lista (ex.: "Agendada"), entra no começo,
        // para continuar aparecendo e não ser trocado sem querer
        const lista = opcoesDeStatus.includes(statusAtual)
            ? opcoesDeStatus
            : [statusAtual, ...opcoesDeStatus];

        // Uma <option> para cada status. "selected" marca o atual.
        // Sem o atributo value, o valor da opção é o próprio texto.
        return lista.map(status => `
            <option ${status === statusAtual ? "selected" : ""}>
                ${escaparHTML(status)}
            </option>
        `).join("");
    }

    // Salva o novo status e redesenha a tabela (a cor muda junto)
    function alterarStatus(consulta, novoStatus) {
        if (!opcoesDeStatus.includes(novoStatus)) return;

        consulta.status = novoStatus;

        salvar();
        renderizarConsultas();
    }

    // Quando o médico escolhe uma opção na lista de status.
    // "change" acontece quando o valor da lista muda (diferente de "click").
    // Mesma ideia da delegação: um evento na tabela para todas as listas.
    $("lista-consultas").addEventListener("change", evento => {
        // A lista de status que mudou (ignora outras mudanças na tabela)
        const lista = evento.target.closest("select[data-codigo]");

        if (!lista) return;

        // Lê de novo o localStorage antes de alterar
        atualizarDados();

        // data-codigo da lista diz qual consulta mudar
        const consulta = localizarConsulta(lista.dataset.codigo);

        if (!consulta) {
            alert("Consulta não encontrada.");
            renderizarConsultas();
            return;
        }

        // lista.value = status escolhido. alterarStatus salva e redesenha
        // a tabela, por isso a cor da etiqueta muda junto.
        alterarStatus(consulta, lista.value);
    });

    // PESQUISA: atualiza a tabela a cada letra digitada
    $("pesquisa-consultas").addEventListener("input", renderizarConsultas);

    // EXCLUIR CONSULTA

    function excluirConsulta(consulta) {
        // confirm mostra OK/Cancelar: true se o médico confirmar
        const confirmar = confirm(
            `Deseja excluir a consulta ${consulta.codigo}?\n\n` +
            `Paciente: ${pacienteNome(consulta)}\n` +
            `Médico: ${consulta.medico}`
        );

        // Clicou em Cancelar: não exclui nada
        if (!confirmar) return;

        // "Exclui" criando uma lista nova SEM essa consulta:
        // fica toda consulta com código diferente (!==) do que vai sair
        consultas = consultas.filter(
            c => c.codigo !== consulta.codigo
        );

        // Salva a lista nova no localStorage e atualiza a tabela.
        // A consulta some também da tela do paciente.
        salvar();
        renderizarConsultas();

        alert("Consulta excluída com sucesso!");
    }

    // ATENDIMENTO MÉDICO

    function abrirAtendimento(consulta) {
        if (consulta.status === "Cancelada" ||
            consulta.status === "Cancelamento solicitado") {
            alert("Não é possível atender uma consulta cancelada ou com cancelamento solicitado.");
            return;
        }

        if (consulta.status === "Realizada") {
            const continuar = confirm(
                "Esta consulta já foi realizada. Deseja abrir o registro?"
            );

            if (!continuar) return;
        } else {
            consulta.status = "Em atendimento";
            salvar();
        }

        $("atendimento-id").value = consulta.codigo;

        $("atendimento-paciente").textContent =
            `Paciente: ${pacienteNome(consulta)}`;

        const registro = consulta.atendimento || {};

        $("anamnese").value = registro.anamnese || "";
        $("exame-fisico").value = registro.exameFisico || "";
        $("diagnostico").value = registro.diagnostico || "";
        $("prescricao").value = registro.prescricao || "";
        $("conduta").value = registro.conduta || "";

        renderizarConsultas();
        abrirModal("modal-atendimento");
    }

    $("form-atendimento").addEventListener("submit", evento => {
        evento.preventDefault();

        atualizarDados();

        const consulta = localizarConsulta($("atendimento-id").value);

        if (!consulta) {
            alert("Consulta não encontrada.");
            return;
        }

        consulta.atendimento = {
            anamnese: $("anamnese").value.trim(),
            exameFisico: $("exame-fisico").value.trim(),
            diagnostico: $("diagnostico").value.trim(),
            prescricao: $("prescricao").value.trim(),
            conduta: $("conduta").value.trim(),
            dataRegistro: new Date().toISOString()
        };

        const finalizar = confirm(
            "Registro salvo. Deseja marcar a consulta como Realizada?"
        );

        consulta.status = finalizar ? "Realizada" : "Em atendimento";

        salvar();
        fecharModal("modal-atendimento");
        renderizarConsultas();

        alert("Atendimento salvo com sucesso!");
    });

    // MODAIS

    // As janelas usam a classe "ativo" para aparecer.
    // No CSS: .modal tem display: none, e .modal.ativo tem display: flex.
    // (Na tela do paciente, as janelas usam hidden.)
    function abrirModal(id) {
        $(id).classList.add("ativo");
    }

    function fecharModal(id) {
        $(id).classList.remove("ativo");
    }

    // Botões X e Cancelar: data-fechar guarda o id da janela que fecham.
    // Aqui não precisa de delegação: esses botões já estão no HTML
    // e não são recriados.
    document.querySelectorAll("[data-fechar]").forEach(botao => {
        botao.addEventListener("click", () => {
            fecharModal(botao.dataset.fechar);
        });
    });

    // Fecha ao clicar fora da janela, no fundo escuro.
    // evento.target === modal só é verdade quando o clique foi no fundo,
    // e não no conteúdo da janela.
    document.querySelectorAll(".modal").forEach(modal => {
        modal.addEventListener("click", evento => {
            if (evento.target === modal) {
                modal.classList.remove("ativo");
            }
        });
    });
}); // fim do DOMContentLoaded
