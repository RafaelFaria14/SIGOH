/* === SIGOH_AVISOS_START === */
// Avisos no canto da tela e janela de confirmacao no mesmo padrao
// do Acesso Medico. Substituem o alert() e o confirm() do navegador
// (a janela "Esta página diz"). Os estilos vêm junto, no sigohEstilos().

function sigohEscapar(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    })[c]);
}

// Coloca os estilos da janela e dos avisos na página (uma vez só)
function sigohEstilos() {
    if (document.getElementById("sigoh-avisos-css")) return;
    const estilo = document.createElement("style");
    estilo.id = "sigoh-avisos-css";
    estilo.textContent = `
        @keyframes sigohModalIn { from { opacity: 0; transform: translateY(10px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
        @keyframes sigohToastIn { from { opacity: 0; transform: translateX(24px); } to { opacity: 1; transform: translateX(0); } }
        .sigoh-modal { position: fixed; inset: 0; z-index: 11000; display: flex; align-items: center; justify-content: center; padding: 20px; overflow-y: auto; background: rgba(6, 15, 28, 0.72); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); }
        html.light-mode .sigoh-modal { background: rgba(15, 23, 42, 0.45); }
        .sigoh-modal__conteudo { width: 100%; max-width: 460px; max-height: 90vh; overflow-y: auto; padding: 28px; background: var(--bg-card-hover); color: var(--text-main); border: 1px solid var(--border-card); border-radius: 22px; box-shadow: var(--shadow-hover); animation: sigohModalIn 0.2s ease; font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; }
        .sigoh-modal__cabecalho { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 22px; padding-bottom: 14px; border-bottom: 1px solid var(--border-card); }
        .sigoh-modal__badge { display: inline-block; padding: 4px 10px; border-radius: 999px; background: rgba(56, 189, 248, 0.14); color: var(--accent); font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px; }
        .sigoh-modal__badge--perigo { background: rgba(239, 68, 68, 0.16); color: var(--color-danger); }
        .sigoh-modal__cabecalho h2 { margin: 0; font-size: 1.3rem; font-weight: 800; color: var(--text-main); }
        .sigoh-modal__fechar { width: 34px; height: 34px; flex-shrink: 0; border-radius: 50%; border: 1px solid var(--border-card); background: var(--input-bg); color: var(--text-main); font-size: 1.25rem; line-height: 1; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; transition: all 0.2s ease; }
        .sigoh-modal__fechar:hover { border-color: var(--accent); color: var(--accent); }
        .sigoh-modal__mensagem { margin: 0; font-size: 0.94rem; color: var(--text-main); line-height: 1.55; }
        .sigoh-modal__detalhes { margin-top: 14px; padding: 14px 16px; border-radius: 12px; background: var(--input-bg); border: 1px solid var(--border-card); font-size: 0.85rem; color: var(--text-sub); display: flex; flex-direction: column; gap: 6px; }
        .sigoh-modal__detalhes strong { color: var(--text-main); }
        .sigoh-modal__botoes { display: flex; justify-content: flex-end; gap: 10px; flex-wrap: wrap; margin-top: 22px; }
        .sigoh-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; border: 1px solid transparent; border-radius: 10px; padding: 9px 16px; cursor: pointer; font-family: inherit; font-weight: 700; font-size: 0.82rem; transition: all 0.2s ease; white-space: nowrap; }
        .sigoh-btn:hover { transform: translateY(-2px); }
        .sigoh-btn--azul { background: #0284c7; border-color: #0284c7; color: #ffffff; box-shadow: 0 6px 16px rgba(2, 132, 199, 0.26); }
        .sigoh-btn--azul:hover { background: #0369a1; border-color: #0369a1; }
        .sigoh-btn--secundario { background: rgba(56, 189, 248, 0.1); border: 1px solid var(--border-card); color: var(--text-main); }
        .sigoh-btn--secundario:hover { border-color: var(--accent); color: var(--accent); background: rgba(56, 189, 248, 0.16); }
        .sigoh-btn--perigo { background: rgba(239, 68, 68, 0.14); border: 1px solid rgba(239, 68, 68, 0.34); color: var(--color-danger); }
        .sigoh-btn--perigo:hover { background: #dc2626; border-color: #dc2626; color: #ffffff; }
        .sigoh-toast-container { position: fixed; top: 24px; right: 24px; z-index: 12000; display: flex; flex-direction: column; gap: 10px; pointer-events: none; }
        .sigoh-toast { display: flex; align-items: center; gap: 12px; min-width: 280px; max-width: 400px; padding: 14px 18px; border-radius: 14px; background: var(--bg-card-hover); border: 1px solid var(--border-card); color: var(--text-main); font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; font-size: 0.88rem; font-weight: 600; box-shadow: var(--shadow-hover); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); pointer-events: auto; animation: sigohToastIn 0.25s ease forwards; }
        .sigoh-toast--sucesso { border-left: 4px solid #10b981; }
        .sigoh-toast--aviso { border-left: 4px solid #f59e0b; }
        .sigoh-toast--erro { border-left: 4px solid #ef4444; }
        .sigoh-toast__icone { width: 26px; height: 26px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 0.85rem; flex-shrink: 0; }
        .sigoh-toast--sucesso .sigoh-toast__icone { background: rgba(16, 185, 129, 0.16); color: #10b981; }
        .sigoh-toast--aviso .sigoh-toast__icone { background: rgba(245, 158, 11, 0.16); color: #f59e0b; }
        .sigoh-toast--erro .sigoh-toast__icone { background: rgba(239, 68, 68, 0.16); color: #ef4444; }
        .sigoh-toast.saindo { opacity: 0; transform: translateX(24px); transition: all 0.25s ease; }
        @media (max-width: 700px) { .sigoh-modal__conteudo { padding: 20px; } .sigoh-toast-container { left: 16px; right: 16px; top: 16px; } .sigoh-toast { min-width: auto; } }
    `;
    document.head.appendChild(estilo);
}

// Mostra um aviso no canto da tela. tipo: "sucesso", "aviso" ou "erro"
function sigohToast(mensagem, tipo = "sucesso") {
    sigohEstilos();
    let container = document.getElementById("sigoh-toast-container");

    if (!container) {
        container = document.createElement("div");
        container.id = "sigoh-toast-container";
        container.className = "sigoh-toast-container";
        container.setAttribute("aria-live", "polite");
        document.body.appendChild(container);
    }

    const icones = { sucesso: "✓", aviso: "!", erro: "✕" };
    const toast = document.createElement("div");
    toast.className = "sigoh-toast sigoh-toast--" + tipo;
    toast.innerHTML =
        '<span class="sigoh-toast__icone">' + (icones[tipo] || icones.sucesso) + "</span>" +
        "<span>" + sigohEscapar(mensagem) + "</span>";
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add("saindo");
        setTimeout(() => toast.remove(), 260);
    }, 3200);
}

// Usado no lugar do alert(): sucesso fica verde, erro vermelho e o resto amarelo
function sigohAviso(mensagem) {
    const texto = String(mensagem ?? "");
    let tipo = "aviso";
    if (/sucesso|registrad/i.test(texto)) tipo = "sucesso";
    else if (/não foi possível|erro/i.test(texto)) tipo = "erro";
    sigohToast(texto, tipo);
}

// Usado no lugar do confirm(). Devolve uma Promise: true = confirmou, false = cancelou.
// opcoes: badge, titulo, texto, detalhes ([rotulo, valor]), botao, perigo
function sigohConfirmar(opcoes = {}, mensagem = "") {
    const perigo = opcoes.perigo ?? true;
    const texto = opcoes.texto || (opcoes.titulo ? mensagem : "");
    const detalhes = (opcoes.detalhes || [])
        .map(([rotulo, valor]) => "<div>" + sigohEscapar(rotulo) + ": <strong>" + sigohEscapar(valor) + "</strong></div>")
        .join("");

    sigohEstilos();

    return new Promise(resolver => {
        const fundo = document.createElement("div");
        fundo.className = "sigoh-modal";
        fundo.setAttribute("role", "dialog");
        fundo.setAttribute("aria-modal", "true");
        fundo.innerHTML =
            '<div class="sigoh-modal__conteudo">' +
                '<div class="sigoh-modal__cabecalho">' +
                    "<div>" +
                        '<span class="sigoh-modal__badge' + (perigo ? " sigoh-modal__badge--perigo" : "") + '">' +
                            sigohEscapar(opcoes.badge || "Confirmação") +
                        "</span>" +
                        "<h2>" + sigohEscapar(opcoes.titulo || mensagem) + "</h2>" +
                    "</div>" +
                    '<button type="button" class="sigoh-modal__fechar" data-resposta="nao" aria-label="Fechar">&times;</button>' +
                "</div>" +
                (texto ? '<p class="sigoh-modal__mensagem">' + sigohEscapar(texto) + "</p>" : "") +
                (detalhes ? '<div class="sigoh-modal__detalhes">' + detalhes + "</div>" : "") +
                '<div class="sigoh-modal__botoes">' +
                    '<button type="button" class="sigoh-btn sigoh-btn--secundario" data-resposta="nao">Cancelar</button>' +
                    '<button type="button" class="sigoh-btn ' + (perigo ? "sigoh-btn--perigo" : "sigoh-btn--azul") + '" data-resposta="sim">' +
                        sigohEscapar(opcoes.botao || "Confirmar") +
                    "</button>" +
                "</div>" +
            "</div>";

        function fechar(resposta) {
            document.removeEventListener("keydown", teclado, true);
            fundo.remove();
            resolver(resposta);
        }

        function teclado(event) {
            if (event.key === "Escape") {
                event.stopPropagation();
                fechar(false);
            }
        }

        fundo.addEventListener("click", event => {
            if (event.target === fundo) return fechar(false);
            const botao = event.target.closest("[data-resposta]");
            if (botao) fechar(botao.dataset.resposta === "sim");
        });

        document.addEventListener("keydown", teclado, true);
        document.body.appendChild(fundo);
        fundo.querySelector('[data-resposta="nao"].sigoh-btn').focus();
    });
}
/* === SIGOH_AVISOS_END === */




/* =========================================
   SIGOH - CONSULTAS DO PACIENTE
========================================= */

// 1. DADOS DEMONSTRATIVOS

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

const hoje = () => {
    const data = new Date();
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
};

const dataFutura = dias => {
    const data = new Date();
    data.setDate(data.getDate() + dias);

    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
};


// 2. ARMAZENAMENTO

const CHAVE = "sigoh_consultas_paciente";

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


/*
=================================================
 SIGOH - ARMAZENAMENTO DE CONSULTAS
=================================================

 Objetivo:
 Recuperar consultas salvas no navegador
 e salvar alterações realizadas pelo paciente.

*/


// ================================================
// 1. RECUPERAR DADOS DO NAVEGADOR
// ================================================

// localStorage.getItem(CHAVE):
// Procura os dados armazenados usando a chave.
//
// JSON.parse():
// Converte o texto JSON em dados JavaScript.
//
// let:
// Permite alterar o valor da variável posteriormente.

let consultas = JSON.parse(
    localStorage.getItem(CHAVE)
);


// ================================================
// 2. VERIFICAR SE EXISTEM DADOS
// ================================================

// if:
// Executa um bloco quando a condição é verdadeira.
//
// !consultas:
// Significa que não existem dados recuperados.
//
// Se não houver consultas salvas,
// utilizamos os dados demonstrativos.

if (!consultas) {

    // Copia a referência do array de exemplos
    // para a variável consultas.

    consultas = exemplos;

    // Salva os exemplos no navegador.

    salvar();

}


// ================================================
// 3. FUNÇÃO PARA SALVAR CONSULTAS
// ================================================

function salvar() {

    // JSON.stringify():
    // Converte o array de consultas em texto JSON.
    //
    // localStorage.setItem():
    // Salva esse texto no navegador.
    //
    // CHAVE:
    // Identifica o armazenamento.

    localStorage.setItem(
        CHAVE,
        JSON.stringify(consultas)
    );

}


// 3. ELEMENTOS DO HTML

const $ = id => document.getElementById(id);

const formulario = $("formularioConsulta");
const form = $("formNovaConsulta");

const pacienteConsulta = $("pacienteConsulta");
const especialidade = $("especialidade");
const medico = $("medico");
const dataConsulta = $("dataConsulta");
const horario = $("horario");

const modal = $("modalDetalhes");

dataConsulta.min = hoje();


// CONEXÃO COM A TELA DE PACIENTES

// Lê os pacientes cadastrados em pacientes.html
// (mesma chave utilizada em pacientes.js)
function carregarPacientes() {
    try {
        const dados = JSON.parse(localStorage.getItem("sigoh_pacientes"));
        return Array.isArray(dados) ? dados : [];
    } catch (erro) {
        console.error("Erro ao carregar pacientes:", erro);
        return [];
    }
}

// Preenche o campo com os pacientes ativos
// e mantém o paciente demonstrativo como opção
function preencherPacientes() {
    pacienteConsulta.innerHTML =
        '<option value="">Selecione o paciente</option>';

    carregarPacientes()
        .filter(p => p.status === "Ativo")
        .forEach(p => pacienteConsulta.add(
            new Option(`${p.nome} - CPF: ${p.cpf}`, p.id)
        ));

    pacienteConsulta.add(
        new Option("Paciente demonstrativo", "demonstrativo")
    );
}


// CONEXÃO COM A TELA DE MÉDICOS

// Junta os médicos de exemplo com os médicos ativos do cadastro.
// O cadastro guarda CRM e UF separados. Aqui eles ficam juntos: 12345-GO.
function buscarMedicos(nomeEspecialidade) {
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

// Adiciona as especialidades do cadastro que ainda não estão na lista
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


// 4. ABRIR E FECHAR FORMULÁRIO

function fecharFormulario() {
    formulario.hidden = true;
    form.reset();

    medico.disabled = true;
    horario.disabled = true;

    medico.innerHTML =
        '<option value="">Selecione primeiro a especialidade</option>';

    horario.innerHTML =
        '<option value="">Selecione médico e data</option>';
}

$("btnNovaConsulta").onclick = () => {
    preencherPacientes();
    preencherEspecialidades();
    formulario.hidden = false;
    formulario.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
};

$("btnFecharFormulario").onclick = fecharFormulario;
$("btnCancelarFormulario").onclick = fecharFormulario;


// 5. SELEÇÃO DE MÉDICOS

especialidade.onchange = () => {
    const lista = buscarMedicos(especialidade.value);

    medico.innerHTML = '<option value="">Selecione um médico</option>';

    lista.forEach(item => {
        medico.add(new Option(item.nome, item.crm));
    });

    medico.disabled = lista.length === 0;

    atualizarHorarios();
};


// 6. HORÁRIOS DISPONÍVEIS

// Atualiza os horários conforme o médico e a data escolhidos
function atualizarHorarios() {

    // Limpa as opções antigas
    horario.innerHTML = '<option value="">Selecione um horário</option>';

    // Verifica se médico e data foram selecionados
    if (!medico.value || !dataConsulta.value) {
        horario.disabled = true;
        return; // Interrompe a função
    }

    // Encontra consultas do mesmo médico e da mesma data
    // Ignora consultas canceladas ou com cancelamento solicitado
    const ocupados = consultas
        .filter(c =>
            c.crm === medico.value &&
            c.data === dataConsulta.value &&
            !["Cancelada", "Cancelamento solicitado"].includes(c.status)
        )
        .map(c => c.horario); // Extrai somente os horários

    // Retira os horários ocupados da lista geral
    const livres = horarios.filter(h => !ocupados.includes(h));

    // Adiciona os horários livres ao campo de seleção
    livres.forEach(h => horario.add(new Option(h, h)));

    // Informa quando não existem horários disponíveis
    if (livres.length === 0) {
        horario.add(new Option("Nenhum horário disponível", ""));
    }

    // Desabilita o campo se não houver horários livres
    horario.disabled = livres.length === 0;
}

// Atualiza os horários quando o médico ou a data mudarem
medico.onchange = atualizarHorarios;
dataConsulta.onchange = atualizarHorarios;

// 7. SOLICITAR CONSULTA

// Executa quando o formulário é enviado
form.onsubmit = event => {

    // Impede o recarregamento padrão da página
    event.preventDefault();

    // Procura o médico selecionado dentro da especialidade
    const profissional = buscarMedicos(especialidade.value)
        .find(m => m.crm === medico.value);

    // Verifica se o médico e o horário foram selecionados
    if (!profissional || !horario.value) {
        sigohAviso("Preencha todos os campos corretamente.");
        return; // Interrompe a execução
    }

    // Verifica se o horário já foi ocupado
    const ocupado = consultas.some(c =>
        c.crm === medico.value &&
        c.data === dataConsulta.value &&
        c.horario === horario.value &&
        !["Cancelada", "Cancelamento solicitado"].includes(c.status)
    );

    // Se estiver ocupado, atualiza os horários e interrompe
    if (ocupado) {
        sigohAviso("Esse horário não está mais disponível.");
        atualizarHorarios();
        return;
    }

    // Procura o paciente selecionado no cadastro
    const pacienteCadastrado = carregarPacientes()
        .find(p => p.id === pacienteConsulta.value);

    // Adiciona a nova consulta ao array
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

    // Salva os dados no localStorage
    salvar();

    // Atualiza as informações exibidas na tela
    atualizarPagina();

    // Fecha e limpa o formulário
    fecharFormulario();

    // Informa que a solicitação foi realizada
    sigohAviso("Solicitação realizada com sucesso!");
};

// 8. FORMATAÇÃO E STATUS

// Formata a data para o padrão brasileiro
const formatarData = data => {

    // Divide a data em ano, mês e dia
    const [ano, mes, dia] = data.split("-");

    // Retorna a data no formato DD/MM/AAAA
    return `${dia}/${mes}/${ano}`;
};


// Relaciona cada status com sua classe CSS
const classesStatus = {
    Confirmada: "status-confirmada",
    Pendente: "status-pendente",
    Realizada: "status-realizada",
    Cancelada: "status-cancelada",
    "Cancelamento solicitado": "status-cancelamento"
};


// Gera o HTML do status com sua classe correspondente
const statusHTML = status => `
    <span class="consulta-status ${classesStatus[status] || ""}">
        ${status}
    </span>
`;


// 9. RENDERIZAR CONSULTAS

// ==========================================
// 8. RENDERIZAR PRÓXIMAS CONSULTAS
// ==========================================

function renderizarProximas() {

    // Filtra as consultas que possuem data de hoje ou futura
    // e que não estejam canceladas ou realizadas
    const lista = consultas
        .filter(c =>
            c.data >= hoje() &&
            !["Cancelada", "Cancelamento solicitado", "Realizada"].includes(c.status)
        )

        // Ordena as consultas pela data e horário
        // As consultas mais próximas aparecem primeiro
        .sort((a, b) =>
            (a.data + a.horario).localeCompare(b.data + b.horario)
        );

    // Se existir alguma consulta, esconde a mensagem de lista vazia
    // Se não existir nenhuma, mostra a mensagem
    $("mensagemVazia").hidden = lista.length > 0;

    // Localiza o elemento onde os cards serão exibidos
    // e insere o HTML gerado para cada consulta
    $("listaProximas").innerHTML = lista.map(c => `

        <!-- Card de uma consulta -->
        <article class="consulta-card">

            <!-- Parte superior do card: código e status -->
            <div class="consulta-card__topo">

                <!-- Código identificador da consulta -->
                <span class="consulta-card__codigo">
                    ${c.codigo}
                </span>

                <!-- Gera o HTML do status com sua classe CSS -->
                ${statusHTML(c.status)}

            </div>

            <!-- Especialidade da consulta -->
            <h3>${SIGOH.escapar(c.especialidade)}</h3>

            <!-- Nome do médico responsável -->
            <p class="consulta-card__medico">
                ${SIGOH.escapar(SIGOH.nomeMedico(c))}
            </p>

            <!-- Informações detalhadas da consulta -->
            <div class="consulta-card__informacoes">

                <!-- Data formatada para o padrão brasileiro -->
                <div>
                    <span>Data</span>
                    <strong>${formatarData(c.data)}</strong>
                </div>

                <!-- Horário da consulta -->
                <div>
                    <span>Horário</span>
                    <strong>${c.horario}</strong>
                </div>

                <!-- Sala onde ocorrerá o atendimento -->
                <div>
                    <span>Sala</span>
                    <strong>${c.sala}</strong>
                </div>

                <!-- CRM do médico -->
                <div>
                    <span>CRM</span>
                    <strong>${c.crm}</strong>
                </div>

            </div>

            <!-- Botões de ação da consulta -->
            <div class="consulta-card__acoes">

                <!-- Botão para abrir os detalhes da consulta -->
                <!-- data-acao identifica a ação -->
                <!-- data-codigo identifica qual consulta será utilizada -->
                <button
                    data-acao="detalhes"
                    data-codigo="${c.codigo}">

                    Detalhes

                </button>

                <!-- Verifica se o status permite solicitar cancelamento -->
                <!-- O botão só aparece para consultas Confirmadas ou Pendentes -->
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

    `).join(""); // Junta todos os cards em uma única string HTML
}


// ==========================================
// 9. RENDERIZAR HISTÓRICO DE CONSULTAS
// ==========================================

function renderizarHistorico() {

    // Filtra as consultas que já passaram
    // ou que foram canceladas / tiveram cancelamento solicitado
    const historico = consultas
        .filter(c =>
            c.data < hoje() ||
            ["Realizada", "Cancelada", "Cancelamento solicitado"].includes(c.status)
        )

        // Ordena o histórico da consulta mais recente
        // para a mais antiga
        .sort((a, b) =>
            (b.data + b.horario).localeCompare(a.data + a.horario)
        );

    // Se houver consultas no histórico, esconde a mensagem de vazio
    // Se não houver, mostra a mensagem
    $("historicoVazio").hidden = historico.length > 0;

    // Localiza o corpo da tabela do histórico
    // e gera uma linha HTML para cada consulta
    $("historicoConsultas").innerHTML = historico.map(c => `

        <!-- Linha correspondente a uma consulta -->
        <tr>

            <!-- Código da consulta -->
            <td>${c.codigo}</td>

            <!-- Especialidade -->
            <td>${SIGOH.escapar(c.especialidade)}</td>

            <!-- Médico responsável -->
            <td>${SIGOH.escapar(SIGOH.nomeMedico(c))}</td>

            <!-- Data formatada -->
            <td>${formatarData(c.data)}</td>

            <!-- Horário -->
            <td>${c.horario}</td>

            <!-- Status da consulta -->
            <td>${statusHTML(c.status)}</td>

            <!-- Coluna de ações -->
            <td>

                <!-- Botão para visualizar os detalhes -->
                <button
                    data-acao="detalhes"
                    data-codigo="${c.codigo}">

                    Detalhes

                </button>

            </td>

        </tr>

    `).join(""); // Junta todas as linhas da tabela
}

// 10. INDICADORES

function atualizarIndicadores() {

    // Filtra as consultas futuras ou de hoje,
    // ignorando aquelas que foram canceladas ou realizadas.
    const proximas = consultas.filter(c =>
        c.data >= hoje() &&
        !["Cancelada", "Cancelamento solicitado", "Realizada"].includes(c.status)
    );

    // Mostra a quantidade de próximas consultas.
    $("totalProximas").textContent = proximas.length;

    // Filtra as próximas consultas para contar somente as confirmadas.
    $("totalConfirmadas").textContent =
        proximas.filter(c => c.status === "Confirmada").length;

    // Percorre todas as consultas e conta as que já foram realizadas.
    $("totalRealizadas").textContent =
        consultas.filter(c => c.status === "Realizada").length;
}

// 11. DETALHES DA CONSULTA

// 11. DETALHES DA CONSULTA

// Função responsável por exibir os detalhes de uma consulta específica.
// Recebe o código da consulta como parâmetro.
function mostrarDetalhes(codigo) {

    // Procura no array "consultas" uma consulta
    // cujo código seja igual ao código recebido pela função.
    // O find() retorna o primeiro elemento que corresponde à condição.
    const c = consultas.find(item => item.codigo === codigo);

    // Verifica se a consulta foi encontrada.
    // Caso "c" não exista, encerra a função imediatamente.
    if (!c) return;

    // Seleciona o elemento HTML com ID "conteudoDetalhes"
    // e insere nele o HTML contendo os dados da consulta.
    // O innerHTML permite inserir elementos HTML.
    // As crases permitem utilizar uma template string
    // e inserir valores das variáveis usando ${}.
    $("conteudoDetalhes").innerHTML = `
        <div class="consulta-detalhe">

            <!-- Exibe o código da consulta -->
            <div>
                <span>Código</span>
                <strong>${c.codigo}</strong>
            </div>

            <!-- Exibe o nome do paciente (preenchido abaixo) -->
            <div>
                <span>Paciente</span>
                <strong id="detalhePaciente"></strong>
            </div>

            <!-- Exibe o status atual da consulta -->
            <div>
                <span>Status</span>
                <strong>${c.status}</strong>
            </div>

            <!-- Exibe a especialidade da consulta -->
            <div>
                <span>Especialidade</span>
                <strong>${SIGOH.escapar(c.especialidade)}</strong>
            </div>

            <!-- Exibe o nome do médico -->
            <div>
                <span>Médico</span>
                <strong>${SIGOH.escapar(SIGOH.nomeMedico(c))}</strong>
            </div>

            <!-- Exibe o CRM do médico -->
            <div>
                <span>CRM</span>
                <strong>${c.crm}</strong>
            </div>

            <!-- Exibe a data formatada da consulta -->
            <div>
                <span>Data</span>
                <strong>${formatarData(c.data)}</strong>
            </div>

            <!-- Exibe o horário da consulta -->
            <div>
                <span>Horário</span>
                <strong>${c.horario}</strong>
            </div>

            <!-- Exibe a sala da consulta -->
            <div>
                <span>Sala</span>
                <strong>${c.sala}</strong>
            </div>

        </div>
    `;

    // Busca o nome atualizado no cadastro de pacientes.
    // textContent insere o nome como texto, sem interpretar HTML.
    const cadastro = carregarPacientes().find(p => p.id === c.pacienteId);

    $("detalhePaciente").textContent =
        cadastro?.nome || c.paciente || "Paciente demonstrativo";

    // Torna o modal visível na tela.
    // hidden = false significa que o elemento não está escondido.
    modal.hidden = false;
}


// Função responsável por fechar o modal de detalhes.
function fecharDetalhes() {

    // Esconde o modal.
    // hidden = true faz o elemento ficar oculto.
    modal.hidden = true;
}


// Define que, ao clicar no botão com ID "btnFecharDetalhes",
// a função fecharDetalhes() será executada.
$("btnFecharDetalhes").onclick = fecharDetalhes;


// Define que, ao clicar no botão do rodapé do modal,
// a mesma função de fechamento será executada.
$("btnFecharDetalhesRodape").onclick = fecharDetalhes;


// Define um evento de clique no modal.
modal.onclick = event => {

    // Verifica se o clique aconteceu diretamente no modal,
    // ou seja, na área externa ao conteúdo interno.
    // event.target representa o elemento que recebeu o clique.
    // Se o elemento clicado for o próprio modal,
    // executa a função para fechá-lo.
    if (event.target === modal) fecharDetalhes();
};


// 12. CANCELAMENTO

// Função responsável por solicitar o cancelamento de uma consulta.
// Recebe o código da consulta que o usuário deseja cancelar.
async function solicitarCancelamento(codigo) {

    // Procura no array "consultas" a consulta
    // que possui o código recebido como parâmetro.
    // O find() retorna a consulta encontrada.
    const consulta = consultas.find(c => c.codigo === codigo);

    // Se a consulta não for encontrada,
    // encerra a função imediatamente.
    if (!consulta) return;

    // Exibe uma caixa de confirmação para o usuário.
    // O confirm() retorna true se o usuário confirmar
    // ou false se ele cancelar/recusar.
    if (!(await sigohConfirmar({ badge: "Cancelamento", titulo: "Cancelar consulta " + consulta.codigo + "?", texto: "A solicita\u00e7\u00e3o ser\u00e1 enviada para a equipe m\u00e9dica, que far\u00e1 a an\u00e1lise do cancelamento.", detalhes: [["Especialidade", consulta.especialidade], ["M\u00e9dico", SIGOH.nomeMedico(consulta)], ["Data e hor\u00e1rio", formatarData(consulta.data) + " \u00e0s " + consulta.horario]], botao: "Sim, solicitar" }))) {

        // Se o usuário não confirmar,
        // encerra a função sem alterar a consulta.
        return;
    }

    // Altera o status da consulta encontrada.
    // O status passa a ser "Cancelamento solicitado".
    consulta.status = "Cancelamento solicitado";

    // Salva as alterações no localStorage.
    // A função salvar() persiste os dados atualizados.
    salvar();

    // Atualiza a interface da página,
    // redesenhando consultas, histórico e indicadores.
    atualizarPagina();

    // Exibe uma mensagem informando que
    // a solicitação de cancelamento foi registrada.
    sigohAviso("Solicitação de cancelamento registrada!");
}


// 13. EVENTOS DOS BOTÕES DINÂMICOS

// Adiciona um evento de clique ao documento inteiro.
// Assim, conseguimos detectar cliques nos botões
// que foram criados dinamicamente pelo JavaScript.
document.addEventListener("click", event => {

    // Procura o botão relacionado ao clique.
    // closest("[data-acao]") busca o próprio elemento clicado
    // ou algum elemento pai que possua o atributo "data-acao".
    // Isso permite que o clique em elementos internos do botão
    // também seja identificado.
    const botao = event.target.closest("[data-acao]");

    // Verifica se nenhum botão com o atributo "data-acao" foi encontrado.
    // Se não encontrou, encerra a função do evento.
    if (!botao) return;

    // Extrai os valores dos atributos data-acao e data-codigo
    // do botão clicado.
    // dataset permite acessar atributos HTML que começam com "data-".
    // A desestruturação cria as variáveis "acao" e "codigo".
    const { acao, codigo } = botao.dataset;

    // Verifica qual ação está associada ao botão.
    // Se a ação for "detalhes", chama a função mostrarDetalhes()
    // passando o código da consulta.
    if (acao === "detalhes") mostrarDetalhes(codigo);

    // Se a ação for "cancelar", chama a função solicitarCancelamento()
    // passando o código da consulta.
    if (acao === "cancelar") solicitarCancelamento(codigo);
});


// 14. ATUALIZAÇÃO GERAL

// Função responsável por atualizar toda a interface da página.
function atualizarPagina() {

    // Atualiza a lista de próximas consultas.
    renderizarProximas();

    // Atualiza a tabela/lista de histórico de consultas.
    renderizarHistorico();

    // Atualiza os indicadores numéricos da página.
    atualizarIndicadores();
}


// 15. INICIALIZAÇÃO

// Executa a função de atualização geral assim que
// este código é executado, carregando os dados na página.
atualizarPagina();