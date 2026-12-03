/*
   SIGOH ACESSO MÉDICO DE CONSULTAS

   Ordem do roteiro:
    1. Acesso pelo CRM
    2. Agenda e indicadores
    3. Filtros por status
    4. Pesquisa
    5. Tabela (status, Editar, Atender e Excluir)
    6. Janela Editar consulta
    7. Janela de atendimento
    8. Funções gerais
*/


// Espera o HTML carregar para os campos e botões já existirem.
// Tudo aqui dentro vale só neste arquivo.
document.addEventListener("DOMContentLoaded", () => {

    // ELEMENTOS E DADOS DA TELA
    // Precisa ficar no topo: as próximas partes usam isso.

    // MESMA CHAVE UTILIZADA PELO MÓDULO DO PACIENTE (consulta.js).
    // É ela que faz o médico ver as consultas marcadas pelo paciente.
    const CHAVE = "sigoh_consultas_paciente";

    // null = nenhum médico acessou ainda. Recebe o CRM ao acessar a agenda.
    let medicoAtual = null;

    // let porque a lista é lida de novo do localStorage (atualizarDados).
    // Dá para chamar antes de a função aparecer: function tem hoisting.
    let consultas = carregarConsultas();

    // Filtro escolhido nos botões de status. Começa mostrando todas.
    let filtroAtual = "todas";

    // Guarda o que fazer quando o médico clicar em Confirmar na janela de confirmação
    let callbackConfirmacao = null;

    // Atalho para document.getElementById (não é jQuery)
    const $ = id => document.getElementById(id);


    // 1. ACESSO PELO CRM

    $("form-acesso").addEventListener("submit", evento => {
        // Impede o navegador de recarregar a página
        evento.preventDefault();
        // Usa só os números do CRM. Assim, "14067-GO" vira "14067"
        // e a UF não aparece repetida (14067-GO-GO).
        const crm = $("crm-medico").value.replace(/\D/g, "");
        const uf = $("uf-medico").value;
        if (!crm || !uf) { mostrarToast("Informe o CRM (números) e a UF para continuar.", "aviso"); return; }
        medicoAtual = { crm, uf, crmCompleto: `${crm}-${uf}` };
        atualizarDados();
        $("identificacao-medico").textContent = `Médico: CRM ${medicoAtual.crmCompleto}`;
        $("crm-cabecalho").textContent = `CRM ${medicoAtual.crmCompleto}`;
        // Troca de tela: esconde o acesso pelo CRM e mostra a agenda
        $("tela-acesso").hidden = true;
        $("tela-agenda").hidden = false;
        renderizarConsultas();
        mostrarToast(`Agenda CRM ${medicoAtual.crmCompleto} carregada.`);
    });

    // Botão "Sair do acesso médico": limpa tudo e volta para a tela de acesso
    $("btn-sair-medico").addEventListener("click", () => {
        medicoAtual = null;
        filtroAtual = "todas";
        // Deixa só o botão "Todas" marcado de novo
        document.querySelectorAll(".filtro-pill").forEach(b => b.classList.toggle("ativo", b.dataset.filtro === "todas"));
        $("form-acesso").reset();
        $("pesquisa-consultas").value = "";
        $("tela-agenda").hidden = true;
        $("tela-acesso").hidden = false;
    });


    // 2. AGENDA E INDICADORES
    // Os 4 cartões do topo. Cada filter conta as consultas de um status.
    // includes confere se o status está na lista de status do cartão.

    function atualizarKPIs() {
        $("kpi-total").textContent = consultas.length;
        $("kpi-confirmadas").textContent = consultas.filter(c => c.status === "Confirmada").length;
        $("kpi-pendentes").textContent = consultas.filter(c =>
            ["Pendente", "Agendada", "Cancelamento solicitado", "Cancelada"].includes(c.status)
        ).length;
        $("kpi-realizadas").textContent = consultas.filter(c =>
            ["Realizada", "Concluída"].includes(c.status)
        ).length;
    }


    // 3. FILTROS POR STATUS
    // Botões Todas, Confirmadas, Pendentes, Realizadas e Canceladas.
    // Um só evento cuida de todos os botões (delegação de eventos).
    // data-filtro do botão diz qual status mostrar.

    $("filtros-status").addEventListener("click", evento => {
        const botao = evento.target.closest(".filtro-pill");
        if (!botao) return;
        // Tira o azul de todos e coloca só no botão clicado (classe ativo)
        document.querySelectorAll(".filtro-pill").forEach(b => b.classList.remove("ativo"));
        botao.classList.add("ativo");
        filtroAtual = botao.dataset.filtro;
        renderizarConsultas();
    });


    // 4. PESQUISA

    // Deixa o texto sem acentos e em minúsculas,
    // para "jose" achar "José". Não muda o que está salvo.
    function normalizarTexto(texto) {
        return String(texto ?? "")
            .normalize("NFD")                 // separa a letra do acento (é = e + ´)
            .replace(/[\u0300-\u036f]/g, "")  // apaga os acentos separados
            .toLowerCase()                    // tudo minúsculo
            .trim();                          // tira espaços do começo e do fim
    }

    // Atualiza a tabela a cada letra digitada
    $("pesquisa-consultas").addEventListener("input", renderizarConsultas);


    // 5. TABELA
    // Monta as linhas com o status e os botões Editar, Atender e Excluir.

    function renderizarConsultas() {
        // Lê de novo o localStorage: o paciente pode ter mudado algo em outra aba
        atualizarDados();
        if (!medicoAtual) return;
        atualizarKPIs();

        const termo = normalizarTexto($("pesquisa-consultas").value);

        // FILTRO: fica só a consulta do status escolhido nos botões.
        // Alguns botões juntam dois status (ex.: Pendente e Agendada).
        const filtradas = consultas.filter(c => {
            if (filtroAtual === "todas") return true;
            if (filtroAtual === "Pendente") return c.status === "Pendente" || c.status === "Agendada";
            if (filtroAtual === "Realizada") return c.status === "Realizada" || c.status === "Concluída";
            if (filtroAtual === "Cancelada") return c.status === "Cancelada" || c.status === "Cancelamento solicitado";
            return c.status === filtroAtual;
        })
        // PESQUISA: depois do filtro, fica só a consulta cujo nome
        // do paciente OU código contém o texto digitado. Vazio = todas.
        .filter(c =>
            normalizarTexto(pacienteNome(c)).includes(termo) ||
            normalizarTexto(c.codigo).includes(termo)
        );

        // Ordena por data e horário (a mais antiga primeiro).
        // "2026-12-05" + "09:00" vira "2026-12-0509:00", fácil de comparar.
        // localeCompare: negativo = a vem antes, positivo = b vem antes.
        // [...filtradas] faz uma cópia, para o sort não mudar a lista original.
        const lista = [...filtradas].sort((a, b) =>
            ((a.data || "") + (a.horario || "")).localeCompare((b.data || "") + (b.horario || ""))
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
                         "change" salva o novo status (ver LISTA DE STATUS). -->
                    <select class="status status-select ${statusClasse(consulta.status)}"
                        data-codigo="${escaparHTML(consulta.codigo)}"
                        aria-label="Mudar o status da consulta">
                        ${opcoesStatus(consulta.status)}
                    </select>
                </td>
                <td>
                    <!-- AÇÕES: data-acao diz o que fazer e data-codigo diz qual
                         consulta. Um só evento trata os cliques (ver BOTÕES DA TABELA). -->
                    <div class="acoes">
                        <button class="btn btn-secundario" data-acao="editar" data-codigo="${escaparHTML(consulta.codigo)}">Editar</button>
                        <button class="btn btn-azul" data-acao="atender" data-codigo="${escaparHTML(consulta.codigo)}">Atender</button>
                        <button class="btn btn-perigo" data-acao="excluir" data-codigo="${escaparHTML(consulta.codigo)}">Excluir</button>
                    </div>
                </td>
            </tr>
        `).join(""); // junta todas as linhas da tabela em um texto só
    }

    // LISTA DE STATUS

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

    // Salva o novo status e redesenha a tabela (a cor e os KPIs mudam junto)
    function alterarStatus(consulta, novoStatus) {
        if (!opcoesDeStatus.includes(novoStatus)) return;

        consulta.status = novoStatus;

        salvar();
        renderizarConsultas();
        mostrarToast(`Status alterado para "${novoStatus}".`);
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
        if (!consulta) { mostrarToast("Consulta não encontrada.", "erro"); renderizarConsultas(); return; }

        // lista.value = status escolhido
        alterarStatus(consulta, lista.value);
    });

    // BOTÕES DA TABELA
    // Um só evento na tabela cuida dos botões Editar, Atender e Excluir
    // de todas as linhas (delegação de eventos). Funciona mesmo depois
    // que a tabela é montada de novo pelo innerHTML.

    $("lista-consultas").addEventListener("click", evento => {
        // Procura o botão clicado (ou o botão em volta do que foi clicado)
        const botao = evento.target.closest("button[data-acao]");
        if (!botao) return;
        atualizarDados();
        // data-codigo do botão diz qual consulta usar
        const consulta = localizarConsulta(botao.dataset.codigo);
        // A consulta pode ter sido excluída em outra aba
        if (!consulta) { mostrarToast("Consulta não encontrada.", "erro"); renderizarConsultas(); return; }
        // data-acao do botão diz o que fazer
        const acao = botao.dataset.acao;
        if (acao === "editar") abrirEdicao(consulta);
        if (acao === "atender") abrirAtendimento(consulta);
        if (acao === "excluir") solicitarExclusao(consulta);
    });

    // BOTÃO EXCLUIR
    // Abre a janela de confirmação. Só exclui se o médico confirmar.

    function solicitarExclusao(consulta) {
        abrirConfirmacao({
            badge: "Exclusão",
            titulo: `Excluir consulta ${consulta.codigo}?`,
            mensagem: "Esta ação remove a consulta permanentemente da agenda e do histórico.",
            detalhesHTML: `
                <div><span>Paciente:</span> <strong>${escaparHTML(pacienteNome(consulta))}</strong></div>
                <div><span>Médico:</span> <strong>${escaparHTML(consulta.medico || "Não informado")}</strong></div>
                <div><span>Data e horário:</span> <strong>${formatarData(consulta.data)} às ${escaparHTML(consulta.horario)}</strong></div>
            `,
            textoBotao: "Sim, excluir",
            perigo: true,
            // Só roda quando o médico clica em "Sim, excluir"
            aoConfirmar: () => {
                atualizarDados();
                // "Exclui" criando uma lista nova SEM essa consulta:
                // fica toda consulta com código diferente (!==) do que vai sair
                consultas = consultas.filter(c => c.codigo !== consulta.codigo);
                // A consulta some também da tela do paciente
                salvar();
                renderizarConsultas();
                mostrarToast(`Consulta ${consulta.codigo} excluída com sucesso.`);
            }
        });
    }


    // 6. JANELA EDITAR CONSULTA

    // Preenche os campos da janela com os dados da consulta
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
        evento.preventDefault();
        atualizarDados();
        // O código da consulta fica guardado em um campo escondido (editar-id),
        // preenchido quando a janela foi aberta (abrirEdicao)
        const consulta = localizarConsulta($("editar-id").value);
        if (!consulta) { mostrarToast("Consulta não encontrada.", "erro"); return; }
        // Altera o objeto da consulta com o que está nos campos.
        // trim() tira espaços do começo e do fim dos textos.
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
        mostrarToast("Alterações salvas com sucesso!");
    });


    // 7. JANELA DE ATENDIMENTO

    // Preenche a janela com o que já foi registrado (ou vazio) e abre
    function carregarFormularioAtendimento(consulta) {
        $("atendimento-id").value = consulta.codigo;
        $("atendimento-paciente").textContent = `${consulta.codigo} • Paciente: ${pacienteNome(consulta)}`;
        // || {} evita erro quando a consulta ainda não tem atendimento
        const registro = consulta.atendimento || {};
        $("anamnese").value = registro.anamnese || "";
        $("exame-fisico").value = registro.exameFisico || "";
        $("diagnostico").value = registro.diagnostico || "";
        $("prescricao").value = registro.prescricao || "";
        $("conduta").value = registro.conduta || "";
        $("marcar-realizada").checked = true;
        renderizarConsultas();
        abrirModal("modal-atendimento");
    }

    // Botão "Atender": confere o status antes de abrir
    function abrirAtendimento(consulta) {
        // Consulta cancelada não pode ser atendida
        if (consulta.status === "Cancelada" || consulta.status === "Cancelamento solicitado") {
            mostrarToast("Não é possível atender uma consulta cancelada ou com cancelamento solicitado.", "aviso");
            return;
        }
        // Consulta já realizada: pergunta se quer só ver o registro
        if (consulta.status === "Realizada") {
            abrirConfirmacao({
                badge: "Registro Clínico",
                titulo: "Consulta já realizada",
                mensagem: "Esta consulta já foi marcada como realizada. Deseja abrir o registro do atendimento?",
                detalhesHTML: `
                    <div><span>Paciente:</span> <strong>${escaparHTML(pacienteNome(consulta))}</strong></div>
                    <div><span>Data:</span> <strong>${formatarData(consulta.data)} às ${escaparHTML(consulta.horario)}</strong></div>
                `,
                textoBotao: "Abrir registro",
                perigo: false,
                aoConfirmar: () => carregarFormularioAtendimento(consulta)
            });
            return;
        }
        // Os outros casos: muda para "Em atendimento" e abre a janela
        consulta.status = "Em atendimento";
        salvar();
        carregarFormularioAtendimento(consulta);
    }

    // Botão "Salvar atendimento"
    $("form-atendimento").addEventListener("submit", evento => {
        evento.preventDefault();
        atualizarDados();
        const consulta = localizarConsulta($("atendimento-id").value);
        if (!consulta) { mostrarToast("Consulta não encontrada.", "erro"); return; }
        // Guarda o registro clínico dentro da própria consulta
        consulta.atendimento = {
            anamnese: $("anamnese").value.trim(),
            exameFisico: $("exame-fisico").value.trim(),
            diagnostico: $("diagnostico").value.trim(),
            prescricao: $("prescricao").value.trim(),
            conduta: $("conduta").value.trim(),
            dataRegistro: new Date().toISOString()
        };
        // Caixinha marcada = Realizada. Desmarcada = continua Em atendimento.
        consulta.status = $("marcar-realizada").checked ? "Realizada" : "Em atendimento";
        salvar();
        fecharModal("modal-atendimento");
        renderizarConsultas();
        mostrarToast("Atendimento salvo com sucesso!");
    });


    // 8. FUNÇÕES GERAIS

    // ARMAZENAMENTO (LOCALSTORAGE)

    // O localStorage guarda texto. JSON.parse transforma em lista.
    // Sem dados ou com erro, devolve lista vazia.
    function carregarConsultas() {
        try {
            const dados = JSON.parse(localStorage.getItem(CHAVE));
            return Array.isArray(dados) ? dados : [];
        } catch (erro) {
            console.error("Erro ao carregar consultas:", erro);
            return [];
        }
    }

    // JSON.stringify transforma a lista em texto para salvar
    function salvar() { localStorage.setItem(CHAVE, JSON.stringify(consultas)); }
    function atualizarDados() { consultas = carregarConsultas(); }

    // AUXILIARES

    // Proteção contra XSS: troca < > & " ' por entidades HTML.
    // Assim, um nome como "<b>Maria</b>" aparece como texto,
    // e não vira código, porque a tabela usa innerHTML.
    // O objeto entre ( ) é a tabela de troca de cada caractere.
    function escaparHTML(valor) {
        return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
        })[caractere]);
    }

    // Busca no cadastro (pacientes.html) o paciente vinculado à consulta
    function pacienteCadastrado(consulta) {
        if (!consulta.pacienteId) return null;
        try {
            const pacientes = JSON.parse(localStorage.getItem("sigoh_pacientes")) || [];
            return pacientes.find(p => p.id === consulta.pacienteId);
        } catch (erro) { return null; }
    }

    // Se o paciente foi excluído do cadastro, usa o nome salvo na consulta
    function pacienteNome(consulta) {
        return pacienteCadastrado(consulta)?.nome || consulta.paciente || "Paciente demonstrativo";
    }

    // AAAA-MM-DD → DD/MM/AAAA
    function formatarData(data) {
        if (!data) return "Não informada";
        const [ano, mes, dia] = data.split("-");
        return `${dia}/${mes}/${ano}`;
    }

    // Classe CSS (cor) de cada status
    function statusClasse(status) {
        const classes = {
            "Pendente": "status-agendada", "Agendada": "status-agendada",
            "Confirmada": "status-confirmada", "Em atendimento": "status-andamento",
            "Realizada": "status-concluida", "Concluída": "status-concluida",
            "Cancelada": "status-cancelada", "Cancelamento solicitado": "status-cancelada"
        };
        return classes[status] || "status-agendada";
    }

    function localizarConsulta(codigo) {
        return consultas.find(c => String(c.codigo) === String(codigo));
    }

    // AVISOS NO CANTO DA TELA (TOAST)
    // tipo: "sucesso" (verde), "aviso" (amarelo) ou "erro" (vermelho).
    // Some sozinho depois de 3,2 segundos (setTimeout).
    function mostrarToast(mensagem, tipo = "sucesso") {
        const container = $("toast-container");
        if (!container) return;
        const icones = { sucesso: "✓", aviso: "!", erro: "✕" };
        const toast = document.createElement("div");
        toast.className = `toast toast--${tipo}`;
        toast.innerHTML = `<span class="toast__icone">${icones[tipo] || "✓"}</span><span>${escaparHTML(mensagem)}</span>`;
        container.appendChild(toast);
        setTimeout(() => {
            // A classe saindo faz o aviso sumir com animação, e depois ele é removido
            toast.classList.add("saindo");
            setTimeout(() => toast.remove(), 260);
        }, 3200);
    }

    // JANELA DE CONFIRMAÇÃO
    // Substitui o confirm() do navegador. Recebe um objeto com os textos
    // e a função aoConfirmar, que só roda se o médico clicar em Confirmar.
    function abrirConfirmacao({ badge = "Confirmação", titulo, mensagem, detalhesHTML = "", textoBotao = "Confirmar", perigo = false, aoConfirmar }) {
        const badgeEl = $("confirm-badge");
        badgeEl.textContent = badge;
        badgeEl.classList.toggle("modal-badge--perigo", perigo);
        $("confirm-titulo").textContent = titulo;
        $("confirm-mensagem").textContent = mensagem;
        const detalhesEl = $("confirm-detalhes");
        if (detalhesHTML) { detalhesEl.innerHTML = detalhesHTML; detalhesEl.hidden = false; }
        else { detalhesEl.innerHTML = ""; detalhesEl.hidden = true; }
        const btnConfirmar = $("btn-confirmar-acao");
        btnConfirmar.textContent = textoBotao;
        // perigo = botão vermelho (Excluir). Sem perigo = botão azul.
        btnConfirmar.className = perigo ? "btn btn-perigo" : "btn btn-azul";
        callbackConfirmacao = aoConfirmar;
        abrirModal("modal-confirmacao");
    }

    // Botão Confirmar: fecha a janela e roda a função guardada
    $("btn-confirmar-acao").addEventListener("click", () => {
        const acao = callbackConfirmacao;
        callbackConfirmacao = null;
        fecharModal("modal-confirmacao");
        if (typeof acao === "function") acao();
    });

    // ABRIR E FECHAR AS JANELAS
    // As janelas usam a classe "ativo" para aparecer.
    // No CSS: .modal tem display: none, e .modal.ativo tem display: flex.
    function abrirModal(id) { $(id).classList.add("ativo"); }
    function fecharModal(id) { $(id).classList.remove("ativo"); }

    // Botões X e Cancelar: data-fechar guarda o id da janela que fecham
    document.querySelectorAll("[data-fechar]").forEach(b => b.addEventListener("click", () => fecharModal(b.dataset.fechar)));
    // Fecha ao clicar fora da janela, no fundo escuro
    document.querySelectorAll(".modal").forEach(m => m.addEventListener("click", e => { if (e.target === m) m.classList.remove("ativo"); }));
    // Fecha ao apertar a tecla Esc
    document.addEventListener("keydown", e => { if (e.key === "Escape") document.querySelectorAll(".modal.ativo").forEach(m => m.classList.remove("ativo")); });
});
