
/* =====================================================
   SIGOH - PORTAL DO PACIENTE
===================================================== */

// Dados demonstrativos
const pacientePadrao = {
    nome: "João da Silva",
    cpf: "000.000.000-00",
    email: "joao@email.com",
    telefone: "(62) 99999-0000"
};

// CONEXÃO COM O CADASTRO DE PACIENTES

// Guarda o ID do paciente escolhido no portal
const CHAVE_PACIENTE_ATUAL = "sigoh_portal_paciente_atual";

// Procura o paciente escolhido entre os pacientes ativos.
// Se não encontrar, o portal mostra o paciente demonstrativo.
const pacienteSelecionado = SIGOH.pacientes().find(p =>
    p.status === "Ativo" &&
    p.id === localStorage.getItem(CHAVE_PACIENTE_ATUAL)
);

// Recupera os dados do paciente
function carregarPaciente() {

    if (pacienteSelecionado) return { ...pacienteSelecionado };

    const dados = localStorage.getItem("sigoh_portal_paciente");

    if (dados) {
        try {
            return {
                ...pacientePadrao,
                ...JSON.parse(dados)
            };
        } catch (erro) {
            console.error("Erro ao carregar os dados do paciente:", erro);
        }
    }

    return { ...pacientePadrao };
}

let paciente = carregarPaciente();

// Atualiza as informações exibidas
function atualizarPerfil() {

    const primeiroNome = paciente.nome.trim().split(" ")[0];
    const inicial = primeiroNome.charAt(0).toUpperCase();

    document.getElementById("nomeSaudacao").textContent = primeiroNome;
    document.getElementById("nomeCabecalho").textContent = paciente.nome;

    document.getElementById("avatarPaciente").textContent = inicial;
    document.getElementById("avatarPerfil").textContent = inicial;

    document.getElementById("perfilNome").textContent = paciente.nome;
    document.getElementById("perfilCpf").textContent = paciente.cpf;
    document.getElementById("perfilEmail").textContent = paciente.email;
    document.getElementById("perfilTelefone").textContent = paciente.telefone;
}

// Elementos do modal
const modal = document.getElementById("modalPerfil");
const formulario = document.getElementById("formPerfil");

// Abre o modal
function abrirModal() {

    document.getElementById("editarNome").value = paciente.nome;
    document.getElementById("editarEmail").value = paciente.email;
    document.getElementById("editarTelefone").value = paciente.telefone;

    modal.classList.add("open");
}

// Fecha o modal
function fecharModal() {
    modal.classList.remove("open");
}

// Botão editar
document.getElementById("btnEditarPerfil")
    .addEventListener("click", abrirModal);

// Botão fechar
document.getElementById("btnFecharModal")
    .addEventListener("click", fecharModal);

// Botão cancelar
document.getElementById("btnCancelar")
    .addEventListener("click", fecharModal);

// Fecha ao clicar fora do modal
modal.addEventListener("click", function (evento) {

    if (evento.target === modal) {
        fecharModal();
    }

});

// Salvar alterações
formulario.addEventListener("submit", function (evento) {

    evento.preventDefault();

    const novoNome = document.getElementById("editarNome").value.trim();
    const novoEmail = document.getElementById("editarEmail").value.trim();
    const novoTelefone = document.getElementById("editarTelefone").value.trim();

    if (!novoNome || !novoEmail || !novoTelefone) {
        alert("Preencha todos os campos.");
        return;
    }

    paciente.nome = novoNome;
    paciente.email = novoEmail;
    paciente.telefone = novoTelefone;

    // Salva no LocalStorage
    if (pacienteSelecionado) {

        // Atualiza o cadastro usado nas outras telas
        const lista = SIGOH.pacientes().map(p =>
            p.id === paciente.id
                ? { ...p, nome: novoNome, email: novoEmail, telefone: novoTelefone }
                : p
        );

        localStorage.setItem("sigoh_pacientes", JSON.stringify(lista));
        preencherSeletor();

    } else {

        localStorage.setItem(
            "sigoh_portal_paciente",
            JSON.stringify(paciente)
        );

    }

    atualizarPerfil();
    fecharModal();

    alert("Perfil atualizado com sucesso!");

});

// Navegação entre as seções do portal
const linksMenu = document.querySelectorAll(".sidebar-menu a");

linksMenu.forEach(function (link) {

    const destino = link.getAttribute("href");

    if (destino && destino.startsWith("#")) {

        link.addEventListener("click", function (evento) {

            evento.preventDefault();

            const secao = document.querySelector(destino);

            if (secao) {
                secao.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }

        });

    }

});

// =====================================================
// ESCOLHER O PACIENTE
// =====================================================

const seletorPaciente = document.getElementById("pacientePortal");

// Coloca na lista o paciente demonstrativo e os pacientes ativos
function preencherSeletor() {

    seletorPaciente.innerHTML = "";
    seletorPaciente.add(new Option("Demonstração - João da Silva", ""));

    SIGOH.pacientes()
        .filter(p => p.status === "Ativo")
        .forEach(p => seletorPaciente.add(
            new Option(`${p.nome} - CPF: ${p.cpf}`, p.id)
        ));

    seletorPaciente.value = pacienteSelecionado?.id || "";
}

// Salva a escolha e recarrega a página com os dados do paciente
seletorPaciente.addEventListener("change", function () {
    localStorage.setItem(CHAVE_PACIENTE_ATUAL, seletorPaciente.value);
    location.reload();
});


// =====================================================
// CONSULTAS E EXAMES DO PACIENTE
// No paciente demonstrativo, continua o mock do HTML.
// =====================================================

function mostrarDadosDoPaciente() {

    const consultas = SIGOH.consultas()
        .filter(c => c.pacienteId === paciente.id);

    const exames = SIGOH.exames()
        .filter(e => e.pacienteId === paciente.id);

    // Uma consulta é futura quando ainda não passou,
    // não foi realizada e não foi cancelada
    const ehFutura = c =>
        c.data >= SIGOH.hoje() &&
        c.status !== "Realizada" &&
        !SIGOH.foiCancelada(c);

    const proximas = consultas
        .filter(ehFutura)
        .sort((a, b) =>
            (a.data + a.horario).localeCompare(b.data + b.horario)
        );

    const historico = consultas
        .filter(c => !ehFutura(c))
        .sort((a, b) =>
            (b.data + b.horario).localeCompare(a.data + a.horario)
        );

    const concluidos = exames.filter(e => e.status === "Concluído");

    // INDICADORES
    document.getElementById("totalConsultas").textContent = proximas.length;
    document.getElementById("totalExames").textContent = concluidos.length;
    document.getElementById("totalHistorico").textContent =
        consultas.filter(c => c.status === "Realizada").length;

    mostrarProximaConsulta(proximas[0]);

    // EXAMES
    document.getElementById("examesPortal").innerHTML = exames.map(e => `
        <article class="portal-exam">
            <div class="exam-icon">🧪</div>

            <div class="exam-description">
                <h3>${SIGOH.escapar([].concat(e.exames || []).join(", "))}</h3>
                <p>Solicitado em ${SIGOH.formatarData(e.data)}</p>
            </div>

            <span class="portal-status ${
                e.status === "Concluído" ? "completed" : "pending"
            }">
                ${e.status === "Concluído"
                    ? "Disponível"
                    : SIGOH.escapar(e.status)}
            </span>
        </article>
    `).join("") || "<p>Você ainda não possui exames.</p>";

    // HISTÓRICO
    document.getElementById("historicoPortal").innerHTML = historico.map(c => `
        <tr>
            <td>${SIGOH.formatarData(c.data)}</td>
            <td>${SIGOH.escapar(SIGOH.nomeMedico(c))}</td>
            <td>${SIGOH.escapar(c.especialidade)}</td>
            <td>
                <span class="portal-status ${
                    c.status === "Realizada" ? "completed" : "pending"
                }">
                    ${SIGOH.escapar(c.status)}
                </span>
            </td>
        </tr>
    `).join("") ||
    '<tr><td colspan="4">Nenhuma consulta no histórico.</td></tr>';
}

function mostrarProximaConsulta(consulta) {

    const status = document.getElementById("statusProxima");
    const area = document.getElementById("proximaConsulta");

    if (!consulta) {
        status.style.display = "none";
        area.innerHTML = "<p>Você não possui consultas agendadas.</p>";
        return;
    }

    // O horário evita que o navegador mostre o dia anterior
    const data = new Date(consulta.data + "T00:00:00");

    const mes = data
        .toLocaleDateString("pt-BR", { month: "short" })
        .replace(".", "")
        .toUpperCase();

    const diaSemana = data
        .toLocaleDateString("pt-BR", { weekday: "long" });

    status.textContent = consulta.status;

    area.innerHTML = `
        <div class="appointment-date">
            <span>${mes}</span>
            <strong>${consulta.data.split("-")[2]}</strong>
            <small>${diaSemana}</small>
        </div>

        <div class="appointment-description">
            <h3>Consulta de ${SIGOH.escapar(consulta.especialidade)}</h3>
            <p>${SIGOH.escapar(SIGOH.nomeMedico(consulta))}</p>

            <div class="appointment-details">
                <span>🕒 ${SIGOH.escapar(consulta.horario)}</span>
                <span>📍 ${SIGOH.escapar(consulta.sala)}</span>
            </div>
        </div>

        <div class="appointment-specialty">
            <span>Especialidade</span>
            <strong>${SIGOH.escapar(consulta.especialidade)}</strong>
        </div>
    `;
}

// Inicialização
preencherSeletor();
atualizarPerfil();

if (pacienteSelecionado) mostrarDadosDoPaciente();
