/* =========================================
   SIGOH - DASHBOARD
   Esta tela só lê os dados. Ela não altera nada.
   Cirurgias e Recuperação Articular são mock.
========================================= */

// Relaciona cada status com sua classe CSS
const classesStatusDashboard = {
    "Pendente": "status-andamento",
    "Confirmada": "status-agendada",
    "Em atendimento": "status-andamento",
    "Realizada": "status-finalizada",
    "Cancelada": "status-cancelada",
    "Cancelamento solicitado": "status-cancelada"
};

function atualizarDashboard() {

    const pacientes = SIGOH.pacientes();
    const consultas = SIGOH.consultas();

    // CARD: PACIENTES
    const ativos = pacientes.filter(p => p.status === "Ativo").length;

    document.getElementById("dashPacientes").textContent = pacientes.length;
    document.getElementById("dashPacientesLegenda").textContent =
        `● ${ativos} ativo(s)`;

    // CARD: CONSULTAS DE HOJE (sem as canceladas)
    const consultasHoje = consultas.filter(c =>
        c.data === SIGOH.hoje() && !SIGOH.foiCancelada(c)
    );

    const emAtendimento = consultasHoje
        .filter(c => c.status === "Em atendimento").length;

    document.getElementById("dashConsultasHoje").textContent =
        consultasHoje.length;
    document.getElementById("dashConsultasLegenda").textContent =
        `● ${emAtendimento} em atendimento`;

    // TABELA: últimas 5 consultas cadastradas
    const recentes = consultas.slice(-5).reverse();

    document.getElementById("dashConsultas").innerHTML =
        recentes.map(c => `
            <tr>
                <td>${SIGOH.escapar(SIGOH.nomePaciente(c))}</td>
                <td>${SIGOH.escapar(SIGOH.nomeMedico(c))}</td>
                <td>
                    ${SIGOH.formatarData(c.data)} às
                    ${SIGOH.escapar(c.horario)}
                </td>
                <td>
                    <span class="status-badge ${
                        classesStatusDashboard[c.status] || "status-agendada"
                    }">
                        ${SIGOH.escapar(c.status)}
                    </span>
                </td>
            </tr>
        `).join("") ||
        '<tr><td colspan="4">Nenhuma consulta cadastrada.</td></tr>';
}

atualizarDashboard();

// Atualiza quando os dados mudam em outra aba do navegador
window.addEventListener("storage", atualizarDashboard);
