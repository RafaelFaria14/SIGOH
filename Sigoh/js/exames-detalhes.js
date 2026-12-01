/* =========================================
   SIGOH - DETALHES DO EXAME
   Usado em exames.html (paciente)
   e em examesMedico.html (médico)
========================================= */

// Caminho da foto de cada exame (pasta Assets).
// Para adicionar outra foto, crie uma nova linha aqui:
// "Nome do exame": "../Assets/nome-da-foto.jpg"
// O nome precisa ser igual ao do catálogo em examesMedico.js.
const IMAGENS_EXAMES = {
    "Raio-X": "../Assets/imagemexame.webp"
};

// Evita que textos digitados sejam interpretados como HTML
function escaparTextoExame(valor) {
    return String(valor ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

// Procura o exame físico da solicitação.
// Se ela não tiver um, usa o último exame físico salvo
// pelo médico para a mesma consulta.
function buscarExameFisico(solicitacao) {

    if (solicitacao.exameFisico) return solicitacao.exameFisico;

    try {
        const registros =
            JSON.parse(localStorage.getItem("sigoh_exames_fisicos")) || [];

        return registros.find(
            registro => registro.consulta === solicitacao.consulta
        ) || {};

    } catch (erro) {
        console.error("Erro ao carregar exame físico:", erro);
        return {};
    }
}

// Monta o HTML com exame físico, resultado e fotos.
// O paciente só vê o resultado quando o exame está concluído.
// O médico (acessoMedico = true) sempre vê o texto do resultado.
function montarDetalhesExame(solicitacao, acessoMedico = false) {

    const exameFisico = buscarExameFisico(solicitacao);
    const sinais = exameFisico.sinaisVitais || {};
    const avaliacao = exameFisico.avaliacao || {};

    const concluido = /conclu|realiz/i.test(solicitacao.status || "");

    // [nome exibido, valor, unidade]
    const campos = [
        ["Pressão arterial", sinais.pressao, ""],
        ["Frequência cardíaca", sinais.frequenciaCardiaca, " bpm"],
        ["Peso", sinais.peso, " kg"],
        ["Altura", sinais.altura, " m"],
        ["IMC", sinais.imc, " kg/m²"],
        ["Dor", avaliacao.dor, ""],
        ["Segmento avaliado", avaliacao.segmento, ""],
        ["Mobilidade", avaliacao.mobilidade, ""],
        ["Inspeção / palpação", avaliacao.inspecao, ""],
        ["Testes ortopédicos", avaliacao.testes, ""],
        ["Força e reflexos", avaliacao.forca, ""]
    ].filter(([, valor]) => valor); // Mostra somente o que foi preenchido

    const camposHTML = campos.map(([nome, valor, unidade]) => `
        <div>
            <span>${nome}</span>
            <strong>${escaparTextoExame(valor)}${unidade}</strong>
        </div>
    `).join("");

    // Fotos dos exames que possuem imagem cadastrada
    const fotosHTML = [].concat(solicitacao.exames || [])
        .filter(nome => IMAGENS_EXAMES[nome])
        .map(nome => `
            <figure>
                <img src="${IMAGENS_EXAMES[nome]}"
                     alt="Imagem ilustrativa: ${escaparTextoExame(nome)}">
                <figcaption>
                    ${escaparTextoExame(nome)} (imagem ilustrativa)
                </figcaption>
            </figure>
        `).join("");

    const resultadoHTML = concluido || acessoMedico
        ? escaparTextoExame(
            solicitacao.resultado || "Resultado ainda não informado."
        )
        : "O resultado será liberado quando o exame for concluído.";

    // Campo da foto: aviso (não concluído), botão de abrir ou "sem foto".
    // <details> e <summary> abrem e fecham a foto sem JavaScript.
    let campoFotoHTML = "<p>Este exame não possui foto.</p>";

    if (!concluido) {
        campoFotoHTML =
            "<p>A foto será liberada quando o exame for concluído.</p>";
    } else if (fotosHTML) {
        campoFotoHTML = `
            <details class="exame-foto">
                <summary>📷 Ver foto do exame</summary>
                ${fotosHTML}
            </details>
        `;
    }

    return `
        <section class="exame-detalhe">
            <h3>Justificativa clínica</h3>
            <p>${escaparTextoExame(
                solicitacao.justificativa || "Não informada."
            )}</p>
        </section>

        <section class="exame-detalhe">
            <h3>Exame físico</h3>
            ${camposHTML
                ? `<div class="exame-detalhe__grid">${camposHTML}</div>`
                : "<p>Nenhum exame físico registrado.</p>"}
        </section>

        <section class="exame-detalhe">
            <h3>Resultado do exame</h3>
            <p>${resultadoHTML}</p>
        </section>

        <section class="exame-detalhe">
            <h3>Foto do exame</h3>
            ${campoFotoHTML}
        </section>
    `;
}
