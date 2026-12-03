document.addEventListener("DOMContentLoaded", () => {
    const CHAVE = "sigoh_consultas_paciente";

    let medicoAtual = null;
    let consultas = carregarConsultas();
    let filtroAtual = "todas";
    let callbackConfirmacao = null;

    const $ = id => document.getElementById(id);

    function carregarConsultas() {
        try {
            const dados = JSON.parse(localStorage.getItem(CHAVE));
            return Array.isArray(dados) ? dados : [];
        } catch (erro) {
            console.error("Erro ao carregar consultas:", erro);
            return [];
        }
    }

    function salvar() { localStorage.setItem(CHAVE, JSON.stringify(consultas)); }
    function atualizarDados() { consultas = carregarConsultas(); }

    function escaparHTML(valor) {
        return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
        })[caractere]);
    }

    function mostrarToast(mensagem, tipo = "sucesso") {
        const container = $("toast-container");
        if (!container) return;
        const icones = { sucesso: "✓", aviso: "!", erro: "✕" };
        const toast = document.createElement("div");
        toast.className = `toast toast--${tipo}`;
        toast.innerHTML = `<span class="toast__icone">${icones[tipo] || "✓"}</span><span>${escaparHTML(mensagem)}</span>`;
        container.appendChild(toast);
        setTimeout(() => {
            toast.classList.add("saindo");
            setTimeout(() => toast.remove(), 260);
        }, 3200);
    }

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
        btnConfirmar.className = perigo ? "btn btn-perigo" : "btn btn-azul";
        callbackConfirmacao = aoConfirmar;
        abrirModal("modal-confirmacao");
    }

    $("btn-confirmar-acao").addEventListener("click", () => {
        const acao = callbackConfirmacao;
        callbackConfirmacao = null;
        fecharModal("modal-confirmacao");
        if (typeof acao === "function") acao();
    });

    // PESQUISA: deixa o texto sem acentos e em minúsculas,
    // para "jose" achar "José". Não muda o que está salvo.
    function normalizarTexto(texto) {
        return String(texto ?? "")
            .normalize("NFD")                 // separa a letra do acento (é = e + ´)
            .replace(/[\u0300-\u036f]/g, "")  // apaga os acentos separados
            .toLowerCase()                    // tudo minúsculo
            .trim();                          // tira espaços do começo e do fim
    }

    function pacienteCadastrado(consulta) {
        if (!consulta.pacienteId) return null;
        try {
            const pacientes = JSON.parse(localStorage.getItem("sigoh_pacientes")) || [];
            return pacientes.find(p => p.id === consulta.pacienteId);
        } catch (erro) { return null; }
    }

    function pacienteNome(consulta) {
        return pacienteCadastrado(consulta)?.nome || consulta.paciente || "Paciente demonstrativo";
    }

    function formatarData(data) {
        if (!data) return "Não informada";
        const [ano, mes, dia] = data.split("-");
        return `${dia}/${mes}/${ano}`;
    }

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

    // ACESSO MÉDICO
    $("form-acesso").addEventListener("submit", evento => {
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
        $("tela-acesso").hidden = true;
        $("tela-agenda").hidden = false;
        renderizarConsultas();
        mostrarToast(`Agenda CRM ${medicoAtual.crmCompleto} carregada.`);
    });

    $("btn-sair-medico").addEventListener("click", () => {
        medicoAtual = null;
        filtroAtual = "todas";
        document.querySelectorAll(".filtro-pill").forEach(b => b.classList.toggle("ativo", b.dataset.filtro === "todas"));
        $("form-acesso").reset();
        $("pesquisa-consultas").value = "";
        $("tela-agenda").hidden = true;
        $("tela-acesso").hidden = false;
    });

    // KPIs E FILTROS RÁPIDOS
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

    $("filtros-status").addEventListener("click", evento => {
        const botao = evento.target.closest(".filtro-pill");
        if (!botao) return;
        document.querySelectorAll(".filtro-pill").forEach(b => b.classList.remove("ativo"));
        botao.classList.add("ativo");
        filtroAtual = botao.dataset.filtro;
        renderizarConsultas();
    });

    // LISTAR CONSULTAS
    function renderizarConsultas() {
        atualizarDados();
        if (!medicoAtual) return;
        atualizarKPIs();

        const termo = normalizarTexto($("pesquisa-consultas").value);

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

        const lista = [...filtradas].sort((a, b) =>
            ((a.data || "") + (a.horario || "")).localeCompare((b.data || "") + (b.horario || ""))
        );

        const tabela = $("lista-consultas");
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
                    <div class="acoes">
                        <button class="btn btn-secundario" data-acao="editar" data-codigo="${escaparHTML(consulta.codigo)}">Editar</button>
                        <button class="btn btn-azul" data-acao="atender" data-codigo="${escaparHTML(consulta.codigo)}">Atender</button>
                        <button class="btn btn-perigo" data-acao="excluir" data-codigo="${escaparHTML(consulta.codigo)}">Excluir</button>
                    </div>
                </td>
            </tr>
        `).join("");
    }

    $("lista-consultas").addEventListener("click", evento => {
        const botao = evento.target.closest("button[data-acao]");
        if (!botao) return;
        atualizarDados();
        const consulta = localizarConsulta(botao.dataset.codigo);
        if (!consulta) { mostrarToast("Consulta não encontrada.", "erro"); renderizarConsultas(); return; }
        const acao = botao.dataset.acao;
        if (acao === "editar") abrirEdicao(consulta);
        if (acao === "atender") abrirAtendimento(consulta);
        if (acao === "excluir") solicitarExclusao(consulta);
    });

    // EDITAR CONSULTA
    function abrirEdicao(consulta) {
        $("editar-id").value = consulta.codigo;
        $("editar-paciente").value = pacienteNome(consulta);
        $("editar-paciente").readOnly = Boolean(pacienteCadastrado(consulta));
        $("editar-data").value = consulta.data;
        $("editar-horario").value = consulta.horario;
        $("editar-especialidade").value = consulta.especialidade;
        $("editar-status").value = consulta.status;
        $("editar-observacao").value = consulta.observacao || "";
        abrirModal("modal-editar");
    }

    $("form-editar").addEventListener("submit", evento => {
        evento.preventDefault();
        atualizarDados();
        const consulta = localizarConsulta($("editar-id").value);
        if (!consulta) { mostrarToast("Consulta não encontrada.", "erro"); return; }
        consulta.paciente = $("editar-paciente").value.trim();
        consulta.data = $("editar-data").value;
        consulta.horario = $("editar-horario").value;
        consulta.especialidade = $("editar-especialidade").value.trim();
        consulta.status = $("editar-status").value;
        consulta.observacao = $("editar-observacao").value.trim();
        salvar();
        fecharModal("modal-editar");
        renderizarConsultas();
        mostrarToast("Alterações salvas com sucesso!");
    });

    // ALTERAR STATUS (lista de opções na tabela)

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

    // PESQUISA: atualiza a tabela a cada letra digitada
    $("pesquisa-consultas").addEventListener("input", renderizarConsultas);

    // EXCLUIR CONSULTA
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
            aoConfirmar: () => {
                atualizarDados();
                consultas = consultas.filter(c => c.codigo !== consulta.codigo);
                salvar();
                renderizarConsultas();
                mostrarToast(`Consulta ${consulta.codigo} excluída com sucesso.`);
            }
        });
    }

    // ATENDIMENTO MÉDICO
    function carregarFormularioAtendimento(consulta) {
        $("atendimento-id").value = consulta.codigo;
        $("atendimento-paciente").textContent = `${consulta.codigo} • Paciente: ${pacienteNome(consulta)}`;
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

    function abrirAtendimento(consulta) {
        if (consulta.status === "Cancelada" || consulta.status === "Cancelamento solicitado") {
            mostrarToast("Não é possível atender uma consulta cancelada ou com cancelamento solicitado.", "aviso");
            return;
        }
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
        consulta.status = "Em atendimento";
        salvar();
        carregarFormularioAtendimento(consulta);
    }

    $("form-atendimento").addEventListener("submit", evento => {
        evento.preventDefault();
        atualizarDados();
        const consulta = localizarConsulta($("atendimento-id").value);
        if (!consulta) { mostrarToast("Consulta não encontrada.", "erro"); return; }
        consulta.atendimento = {
            anamnese: $("anamnese").value.trim(),
            exameFisico: $("exame-fisico").value.trim(),
            diagnostico: $("diagnostico").value.trim(),
            prescricao: $("prescricao").value.trim(),
            conduta: $("conduta").value.trim(),
            dataRegistro: new Date().toISOString()
        };
        consulta.status = $("marcar-realizada").checked ? "Realizada" : "Em atendimento";
        salvar();
        fecharModal("modal-atendimento");
        renderizarConsultas();
        mostrarToast("Atendimento salvo com sucesso!");
    });

    function abrirModal(id) { $(id).classList.add("ativo"); }
    function fecharModal(id) { $(id).classList.remove("ativo"); }

    document.querySelectorAll("[data-fechar]").forEach(b => b.addEventListener("click", () => fecharModal(b.dataset.fechar)));
    document.querySelectorAll(".modal").forEach(m => m.addEventListener("click", e => { if (e.target === m) m.classList.remove("ativo"); }));
    document.addEventListener("keydown", e => { if (e.key === "Escape") document.querySelectorAll(".modal.ativo").forEach(m => m.classList.remove("ativo")); });
});