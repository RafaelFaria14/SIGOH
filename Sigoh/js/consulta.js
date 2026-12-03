/*
   SIGOH CONSULTAS DO PACIENTE

   Ordem do roteiro:
    1. Abrir o formulário
    2. Pacientes
    3. Especialidades
    4. Médicos
    5. Data e horário
    6. Salvar a consulta
    7. Card após salvamento da consulta
    8. Detalhes da consulta
    9. Indicadores
   10. Histórico
   11. Solicitar cancelamento
   12. Funções gerais e inicialização
*/


// ELEMENTOS DA TELA
// Precisa ficar no topo: as próximas partes usam esses elementos
// assim que a página carrega.

// Atalho para document.getElementById (não é jQuery)
const $ = id => document.getElementById(id);

const formulario = $("formularioConsulta"); // área inteira do formulário
const form = $("formNovaConsulta");         // <form> com os campos

const pacienteConsulta = $("pacienteConsulta");
const especialidade = $("especialidade");
const medico = $("medico");
const dataConsulta = $("dataConsulta");
const horario = $("horario");

const modal = $("modalDetalhes");


// 1. ABRIR O FORMULÁRIO

// Botão "+ Solicitar consulta"
$("btnNovaConsulta").onclick = () => {
    preencherPacientes();
    preencherEspecialidades();
    // Tira o hidden e o formulário aparece (no CSS, [hidden] usa display none)
    formulario.hidden = false;
    formulario.scrollIntoView({
        behavior: "smooth", // rolagem suave
        block: "start"      // começo do formulário no topo da tela
    });
};

// Esconde e limpa o formulário, voltando os campos ao estado inicial
function fecharFormulario() {
    // Esconde o formulário de novo
    formulario.hidden = true;
    form.reset();

    // disabled deixa o campo bloqueado e mais apagado (CSS :disabled)
    medico.disabled = true;
    horario.disabled = true;

    medico.innerHTML =
        '<option value="">Selecione primeiro a especialidade</option>';

    horario.innerHTML =
        '<option value="">Selecione médico e data</option>';
}

$("btnFecharFormulario").onclick = fecharFormulario;
$("btnCancelarFormulario").onclick = fecharFormulario;


// 2. PACIENTES
// Integração com a tela de Pacientes (mesma chave do pacientes.js)

// Lê os pacientes salvos. Sem dados ou com erro, devolve lista vazia.
function carregarPacientes() {
    try {
        const dados = JSON.parse(localStorage.getItem("sigoh_pacientes"));
        return Array.isArray(dados) ? dados : [];
    } catch (erro) {
        console.error("Erro ao carregar pacientes:", erro);
        return [];
    }
}

// Mostra só os pacientes ativos. O texto mostra nome e CPF,
// e o value é o ID, que liga o paciente à consulta.
function preencherPacientes() {
    // Limpa antes, para não repetir os pacientes a cada clique
    pacienteConsulta.innerHTML =
        '<option value="">Selecione o paciente</option>';

    carregarPacientes()
        .filter(p => p.status === "Ativo")
        .forEach(p => pacienteConsulta.add(
            new Option(`${p.nome} - CPF: ${p.cpf}`, p.id)
        ));

    // Opção mock, para testar sem cadastrar um paciente
    pacienteConsulta.add(
        new Option("Paciente demonstrativo", "demonstrativo")
    );
}


// 3. ESPECIALIDADES

// Adiciona as especialidades dos médicos cadastrados que ainda
// não estão na lista. Não limpa a lista, então confere antes com some().
function preencherEspecialidades() {
    SIGOH.medicos()
        .filter(m => m.status === "Ativo")
        .forEach(m => {
            const jaExiste = [...especialidade.options]
                .some(opcao => opcao.value === m.especialidade);

            if (!jaExiste) {
                especialidade.add(new Option(m.especialidade, m.especialidade));
            }
        });
}


// 4. MÉDICOS
// Integração com a tela de Médicos

// Junta os médicos de exemplo (lista no final do arquivo)
// com os médicos ativos do cadastro, sem repetir o mesmo CRM.
function buscarMedicos(nomeEspecialidade) {
    // O cadastro guarda CRM e UF separados. Aqui ficam juntos: 12345-GO.
    const cadastrados = SIGOH.medicos().map(m => ({
        id: m.id,
        nome: m.nome,
        crm: `${m.crm}-${m.uf}`,
        especialidade: m.especialidade,
        status: m.status
    }));

    // Se o CRM já está no cadastro, o médico de exemplo não aparece
    const demonstrativos = (medicos[nomeEspecialidade] || [])
        .filter(m => !cadastrados.some(c => c.crm === m.crm));

    const ativos = cadastrados.filter(m =>
        m.status === "Ativo" && m.especialidade === nomeEspecialidade
    );

    return [...demonstrativos, ...ativos];
}

// Ao trocar a especialidade, mostra os médicos dela.
// O texto é o nome, e o value é o CRM.
especialidade.onchange = () => {
    const lista = buscarMedicos(especialidade.value);

    medico.innerHTML = '<option value="">Selecione um médico</option>';

    lista.forEach(item => {
        medico.add(new Option(item.nome, item.crm));
    });

    // Sem médicos, o campo fica bloqueado
    medico.disabled = lista.length === 0;

    atualizarHorarios();
};


// 5. DATA E HORÁRIO

// Mostra só os horários livres do médico na data escolhida
function atualizarHorarios() {
    horario.innerHTML = '<option value="">Selecione um horário</option>';

    // Sem médico ou sem data, ainda não dá para calcular os horários
    if (!medico.value || !dataConsulta.value) {
        horario.disabled = true;
        return;
    }

    // Horários já ocupados (consultas canceladas liberam o horário)
    const ocupados = consultas
        .filter(c =>
            c.crm === medico.value &&
            c.data === dataConsulta.value &&
            !["Cancelada", "Cancelamento solicitado"].includes(c.status)
        )
        .map(c => c.horario);

    const livres = horarios.filter(h => !ocupados.includes(h));

    livres.forEach(h => horario.add(new Option(h, h)));

    if (livres.length === 0) {
        horario.add(new Option("Nenhum horário disponível", ""));
    }

    horario.disabled = livres.length === 0;
}

medico.onchange = atualizarHorarios;
dataConsulta.onchange = atualizarHorarios;


// 6. SALVAR A CONSULTA
// Botão "Confirmar solicitação"

form.onsubmit = event => {
    // Impede o navegador de recarregar a página
    event.preventDefault();

    const profissional = buscarMedicos(especialidade.value)
        .find(m => m.crm === medico.value);

    if (!profissional || !horario.value) {
        alert("Preencha todos os campos corretamente.");
        return;
    }

    // Confere de novo, caso o horário tenha sido ocupado em outra aba
    const ocupado = consultas.some(c =>
        c.crm === medico.value &&
        c.data === dataConsulta.value &&
        c.horario === horario.value &&
        !["Cancelada", "Cancelamento solicitado"].includes(c.status)
    );

    if (ocupado) {
        alert("Esse horário não está mais disponível.");
        atualizarHorarios();
        return;
    }

    // Paciente escolhido. Com o demonstrativo, fica undefined.
    const pacienteCadastrado = carregarPacientes()
        .find(p => p.id === pacienteConsulta.value);

    // Os IDs ligam a consulta aos cadastros. Os nomes também ficam salvos,
    // para aparecerem mesmo se o cadastro for excluído.
    consultas.push({
        codigo: "CON" + Date.now(),
        pacienteId: pacienteCadastrado?.id || null,
        paciente: pacienteCadastrado?.nome || "Paciente demonstrativo",
        especialidade: especialidade.value,
        medicoId: profissional.id || null,
        medico: profissional.nome,
        crm: profissional.crm,
        data: dataConsulta.value,
        horario: horario.value,
        sala: "Sala 03",
        status: "Pendente"
    });

    salvar();
    atualizarPagina();
    fecharFormulario();

    alert("Solicitação realizada com sucesso!");
};


// 7. CARD APÓS SALVAMENTO DA CONSULTA
// Cards de "Próximas consultas"

function renderizarProximas() {
    // Hoje ou depois, sem as canceladas e as realizadas
    const lista = consultas
        .filter(c =>
            c.data >= hoje() &&
            !["Cancelada", "Cancelamento solicitado", "Realizada"].includes(c.status)
        )
        // A mais próxima aparece primeiro
        .sort((a, b) =>
            (a.data + a.horario).localeCompare(b.data + b.horario)
        );

    // A mensagem de lista vazia só aparece quando não há consultas
    $("mensagemVazia").hidden = lista.length > 0;

    // Um card para cada consulta. Os botões guardam a ação e o código
    // da consulta em data-acao e data-codigo (ver parte 12).
    $("listaProximas").innerHTML = lista.map(c => `
        <article class="consulta-card">

            <div class="consulta-card__topo">
                <span class="consulta-card__codigo">
                    ${c.codigo}
                </span>

                ${statusHTML(c.status)}
            </div>

            <h3>${SIGOH.escapar(c.especialidade)}</h3>

            <p class="consulta-card__medico">
                ${SIGOH.escapar(SIGOH.nomeMedico(c))}
            </p>

            <div class="consulta-card__informacoes">
                <div>
                    <span>Data</span>
                    <strong>${formatarData(c.data)}</strong>
                </div>

                <div>
                    <span>Horário</span>
                    <strong>${c.horario}</strong>
                </div>

                <div>
                    <span>Sala</span>
                    <strong>${c.sala}</strong>
                </div>

                <div>
                    <span>CRM</span>
                    <strong>${c.crm}</strong>
                </div>
            </div>

            <div class="consulta-card__acoes">
                <button
                    data-acao="detalhes"
                    data-codigo="${c.codigo}">
                    Detalhes
                </button>

                <!-- Cancelamento só para consultas Confirmadas ou Pendentes -->
                ${["Confirmada", "Pendente"].includes(c.status) ? `
                    <button
                        class="btn-cancelar"
                        data-acao="cancelar"
                        data-codigo="${c.codigo}">
                        Solicitar cancelamento
                    </button>
                ` : ""}
            </div>

        </article>
    `).join(""); // junta todos os cards em um texto só
}


// 8. DETALHES DA CONSULTA
// Botão "Detalhes" dos cards e do histórico

function mostrarDetalhes(codigo) {
    const c = consultas.find(item => item.codigo === codigo);

    // Consulta não encontrada: para aqui, sem dar erro
    if (!c) return;

    $("conteudoDetalhes").innerHTML = `
        <div class="consulta-detalhe">
            <div>
                <span>Código</span>
                <strong>${c.codigo}</strong>
            </div>

            <div>
                <span>Paciente</span>
                <strong id="detalhePaciente"></strong>
            </div>

            <div>
                <span>Status</span>
                <strong>${c.status}</strong>
            </div>

            <div>
                <span>Especialidade</span>
                <strong>${SIGOH.escapar(c.especialidade)}</strong>
            </div>

            <div>
                <span>Médico</span>
                <strong>${SIGOH.escapar(SIGOH.nomeMedico(c))}</strong>
            </div>

            <div>
                <span>CRM</span>
                <strong>${c.crm}</strong>
            </div>

            <div>
                <span>Data</span>
                <strong>${formatarData(c.data)}</strong>
            </div>

            <div>
                <span>Horário</span>
                <strong>${c.horario}</strong>
            </div>

            <div>
                <span>Sala</span>
                <strong>${c.sala}</strong>
            </div>
        </div>
    `;

    // Nome atual do cadastro. Se o paciente foi excluído, usa o nome
    // salvo na consulta. textContent mostra o nome só como texto.
    const cadastro = carregarPacientes().find(p => p.id === c.pacienteId);

    $("detalhePaciente").textContent =
        cadastro?.nome || c.paciente || "Paciente demonstrativo";

    // Mostra a janela de detalhes
    modal.hidden = false;
}

function fecharDetalhes() {
    modal.hidden = true;
}

$("btnFecharDetalhes").onclick = fecharDetalhes;
$("btnFecharDetalhesRodape").onclick = fecharDetalhes;

// Fecha ao clicar fora da janela (no fundo escuro)
modal.onclick = event => {
    if (event.target === modal) fecharDetalhes();
};


// 9. INDICADORES
// Os 3 cartões do topo da página

function atualizarIndicadores() {
    // Mesmo filtro dos cards de próximas consultas
    const proximas = consultas.filter(c =>
        c.data >= hoje() &&
        !["Cancelada", "Cancelamento solicitado", "Realizada"].includes(c.status)
    );

    $("totalProximas").textContent = proximas.length;

    $("totalConfirmadas").textContent =
        proximas.filter(c => c.status === "Confirmada").length;

    // Realizadas de qualquer data
    $("totalRealizadas").textContent =
        consultas.filter(c => c.status === "Realizada").length;
}


// 10. HISTÓRICO
// Tabela "Histórico de consultas"

function renderizarHistorico() {
    // Já passaram, foram realizadas ou foram canceladas
    const historico = consultas
        .filter(c =>
            c.data < hoje() ||
            ["Realizada", "Cancelada", "Cancelamento solicitado"].includes(c.status)
        )
        // A mais recente aparece primeiro
        .sort((a, b) =>
            (b.data + b.horario).localeCompare(a.data + a.horario)
        );

    // A mensagem de histórico vazio só aparece sem consultas
    $("historicoVazio").hidden = historico.length > 0;

    // Uma linha da tabela para cada consulta
    $("historicoConsultas").innerHTML = historico.map(c => `
        <tr>
            <td>${c.codigo}</td>
            <td>${SIGOH.escapar(c.especialidade)}</td>
            <td>${SIGOH.escapar(SIGOH.nomeMedico(c))}</td>
            <td>${formatarData(c.data)}</td>
            <td>${c.horario}</td>
            <td>${statusHTML(c.status)}</td>
            <td>
                <button
                    data-acao="detalhes"
                    data-codigo="${c.codigo}">
                    Detalhes
                </button>
            </td>
        </tr>
    `).join("");
}


// 11. SOLICITAR CANCELAMENTO
// O paciente só solicita. A consulta continua salva,
// e o horário volta a ficar livre.

function solicitarCancelamento(codigo) {
    const consulta = consultas.find(c => c.codigo === codigo);

    if (!consulta) return;

    if (!confirm("Deseja solicitar o cancelamento desta consulta?")) {
        return;
    }

    consulta.status = "Cancelamento solicitado";

    salvar();
    atualizarPagina();

    alert("Solicitação de cancelamento registrada!");
}


// 12. FUNÇÕES GERAIS

// Cliques nos botões criados pelo JavaScript (cards e histórico).
// Um só evento na página cuida de todos (delegação de eventos).
document.addEventListener("click", event => {
    const botao = event.target.closest("[data-acao]");

    // O clique não foi em um botão com data-acao
    if (!botao) return;

    // Lê data-acao e data-codigo do botão
    const { acao, codigo } = botao.dataset;

    if (acao === "detalhes") mostrarDetalhes(codigo);
    if (acao === "cancelar") solicitarCancelamento(codigo);
});


// DADOS DEMONSTRATIVOS (MOCK)

// Médicos de exemplo por especialidade (usados na parte 4)
const medicos = {
    Ortopedia: [
        { nome: "Dr. Rafael Faria", crm: "14067-GO" },
        { nome: "Dra. liz macedo", crm: "23456-GO" }
    ],

    Traumatologia: [
        { nome: "Dr. Rennan Fidelis", crm: "34567-GO" }
    ],

    Fisiatria: [
        { nome: "Dra. Sofia Espanha", crm: "45678-GO" }
    ]
};

const horarios = [
    "08:00", "09:00", "10:00", "11:00",
    "13:00", "14:00", "15:00", "16:00"
];


// DATAS

// Data de hoje no formato AAAA-MM-DD (o mês começa em 0, por isso o +1)
const hoje = () => {
    const data = new Date();
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
};

// Data daqui a alguns dias. Com número negativo, volta no tempo.
const dataFutura = dias => {
    const data = new Date();
    data.setDate(data.getDate() + dias);

    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
};


// ARMAZENAMENTO (LOCALSTORAGE)

const CHAVE = "sigoh_consultas_paciente";

// Consultas de exemplo, salvas só quando ainda não há nada no navegador
const exemplos = [
    {
        codigo: "CON001",
        especialidade: "Ortopedia",
        medico: "Dr. Rafael Faria",
        crm: "14067-GO",
        data: dataFutura(3),
        horario: "09:00",
        sala: "Sala 02",
        status: "Confirmada"
    },
    {
        codigo: "CON002",
        especialidade: "Traumatologia",
        medico: "Dr. Rennan Fidelis",
        crm: "34567-GO",
        data: dataFutura(7),
        horario: "14:00",
        sala: "Sala 04",
        status: "Pendente"
    },
    {
        codigo: "CON003",
        especialidade: "Ortopedia",
        medico: "Dra. liz macedo",
        crm: "23456-GO",
        data: dataFutura(-10),
        horario: "10:00",
        sala: "Sala 01",
        status: "Realizada"
    }
];

// O localStorage guarda texto. JSON.parse transforma em lista.
let consultas = JSON.parse(
    localStorage.getItem(CHAVE)
);

if (!consultas) {
    consultas = exemplos;
    salvar();
}

function salvar() {
    localStorage.setItem(
        CHAVE,
        JSON.stringify(consultas)
    );
}


// FORMATAÇÃO

// AAAA-MM-DD → DD/MM/AAAA
const formatarData = data => {
    const [ano, mes, dia] = data.split("-");
    return `${dia}/${mes}/${ano}`;
};

// Classe CSS (cor) de cada status
const classesStatus = {
    Confirmada: "status-confirmada",
    Pendente: "status-pendente",
    Realizada: "status-realizada",
    Cancelada: "status-cancelada",
    "Cancelamento solicitado": "status-cancelamento"
};

// Etiqueta colorida do status
const statusHTML = status => `
    <span class="consulta-status ${classesStatus[status] || ""}">
        ${status}
    </span>
`;


// ATUALIZAÇÃO DA TELA

// Redesenha os cards, o histórico e os indicadores
function atualizarPagina() {
    renderizarProximas();
    renderizarHistorico();
    atualizarIndicadores();
}


// INICIALIZAÇÃO
// Fica por último porque usa tudo o que foi definido acima.

// Não deixa escolher uma data que já passou
dataConsulta.min = hoje();

atualizarPagina();
