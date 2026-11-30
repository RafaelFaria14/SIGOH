



document.addEventListener("DOMContentLoaded", () => {
    // MESMA CHAVE UTILIZADA PELO MÓDULO DO PACIENTE
    const CHAVE = "sigoh_consultas_paciente";

    let medicoAtual = null;
    let consultas = carregarConsultas();

    const $ = id => document.getElementById(id);

    // =====================================
    // ARMAZENAMENTO
    // =====================================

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

    // =====================================
    // FUNÇÕES AUXILIARES
    // =====================================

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

    // =====================================
    // ACESSO DO MÉDICO
    // =====================================

    $("form-acesso").addEventListener("submit", evento => {
        evento.preventDefault();

        const crm = $("crm-medico").value.trim();
        const uf = $("uf-medico").value;

        if (!crm || !uf) {
            alert("Informe o CRM e a UF.");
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

        $("tela-acesso").hidden = true;
        $("tela-agenda").hidden = false;

        renderizarConsultas();
    });

    $("btn-sair-medico").addEventListener("click", () => {
        medicoAtual = null;

        $("form-acesso").reset();
        $("tela-agenda").hidden = true;
        $("tela-acesso").hidden = false;
    });

    // =====================================
    // LISTAGEM SEM FILTROS
    // =====================================

    // =====================================
    // LISTAR CONSULTAS
    // =====================================

   
function renderizarConsultas() {
    atualizarDados();

    if (!medicoAtual) return;

    // A agenda demonstrativa exibe todas as consultas cadastradas.
    const lista = [...consultas].sort((a, b) =>
        ((a.data || "") + (a.horario || "")).localeCompare(
            (b.data || "") + (b.horario || "")
        )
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
                <span class="status ${statusClasse(consulta.status)}">
                    ${escaparHTML(consulta.status || "Pendente")}
                </span>
            </td>
            <td>
                <div class="acoes">
                    <button class="btn btn-secundario" data-acao="editar"
                        data-codigo="${escaparHTML(consulta.codigo)}">Editar</button>
                    <button class="btn btn-secundario" data-acao="status"
                        data-codigo="${escaparHTML(consulta.codigo)}">Status</button>
                    <button class="btn btn-azul" data-acao="atender"
                        data-codigo="${escaparHTML(consulta.codigo)}">Atender</button>
                    <button class="btn btn-perigo" data-acao="excluir"
                        data-codigo="${escaparHTML(consulta.codigo)}">Excluir</button>
                </div>
            </td>
        </tr>
    `).join("");
}

    // =====================================
    // EVENTOS DOS BOTÕES
    // =====================================

    $("lista-consultas").addEventListener("click", evento => {
        const botao = evento.target.closest("button[data-acao]");

        if (!botao) return;

        atualizarDados();

        const consulta = localizarConsulta(botao.dataset.codigo);

      if (!consulta) {
    alert("Consulta não encontrada.");
    renderizarConsultas();
    return;
}

        const acao = botao.dataset.acao;

        if (acao === "editar") abrirEdicao(consulta);
        if (acao === "status") alterarStatus(consulta);
        if (acao === "atender") abrirAtendimento(consulta);
        if (acao === "excluir") excluirConsulta(consulta);
    });

    // =====================================
    // EDITAR CONSULTA
    // =====================================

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

    $("form-editar").addEventListener("submit", evento => {
        evento.preventDefault();

        atualizarDados();

        const consulta = localizarConsulta($("editar-id").value);

        if (!consulta) {
            alert("Consulta não encontrada.");
            return;
        }

        consulta.paciente = $("editar-paciente").value.trim();
        consulta.data = $("editar-data").value;
        consulta.horario = $("editar-horario").value;
        consulta.especialidade = $("editar-especialidade").value.trim();
        consulta.status = $("editar-status").value;
        consulta.observacao = $("editar-observacao").value.trim();

        salvar();
        fecharModal("modal-editar");
        renderizarConsultas();

        alert("Consulta atualizada com sucesso!");
    });

    // =====================================
    // ALTERAR STATUS
    // =====================================

    function alterarStatus(consulta) {
        const opcoes = [
            "Pendente",
            "Confirmada",
            "Em atendimento",
            "Realizada",
            "Cancelada",
            "Cancelamento solicitado"
        ];

        const novoStatus = prompt(
            `Status atual: ${consulta.status}\n\n` +
            `Digite o novo status:\n${opcoes.join("\n")}`
        );

        if (novoStatus === null) return;

        const escolhido = opcoes.find(
            status => status.toLowerCase() === novoStatus.trim().toLowerCase()
        );

        if (!escolhido) {
            alert("Status inválido.");
            return;
        }

        consulta.status = escolhido;

        salvar();
        renderizarConsultas();

        alert("Status alterado com sucesso!");
    }

    // =====================================
    // EXCLUIR CONSULTA
    // =====================================

    function excluirConsulta(consulta) {
        const confirmar = confirm(
            `Deseja excluir a consulta ${consulta.codigo}?\n\n` +
            `Paciente: ${pacienteNome(consulta)}\n` +
            `Médico: ${consulta.medico}`
        );

        if (!confirmar) return;

        consultas = consultas.filter(
            c => c.codigo !== consulta.codigo
        );

        salvar();
        renderizarConsultas();

        alert("Consulta excluída com sucesso!");
    }

    // =====================================
    // ATENDIMENTO MÉDICO
    // =====================================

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

    // =====================================
    // MODAIS
    // =====================================

    function abrirModal(id) {
        $(id).classList.add("ativo");
    }

    function fecharModal(id) {
        $(id).classList.remove("ativo");
    }

    document.querySelectorAll("[data-fechar]").forEach(botao => {
        botao.addEventListener("click", () => {
            fecharModal(botao.dataset.fechar);
        });
    });

    document.querySelectorAll(".modal").forEach(modal => {
        modal.addEventListener("click", evento => {
            if (evento.target === modal) {
                modal.classList.remove("ativo");
            }
        });
    });
});
