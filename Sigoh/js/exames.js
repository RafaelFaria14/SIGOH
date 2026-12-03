/*
   SIGOH PÁGINA DE EXAMES DO PACIENTE

   O paciente só OBSERVA: não solicita exames aqui.

   Ordem do roteiro:
    1. Pesquisa do catálogo
    2. Cards do catálogo de exames
    3. Ver informações (janela do catálogo)
    4. Minhas solicitações (tabela e cards de cima)
    5. Ver exame (detalhes, resultado e foto)
    6. Funções gerais e inicialização
*/

// Espera o HTML carregar. Tudo aqui dentro vale só neste arquivo.
document.addEventListener("DOMContentLoaded", () => {

    // ELEMENTOS DA TELA
    // Ficam no topo: as próximas partes usam esses elementos.

    const listaCatalogo = document.getElementById("listaCatalogoExames");
    const pesquisaExames = document.getElementById("pesquisaExames");
    const catalogoVazio = document.getElementById("catalogoVazio");

    const listaSolicitacoes = document.getElementById("listaSolicitacoes");
    const solicitacoesVazias = document.getElementById("solicitacoesVazias");

    const totalSolicitacoes = document.getElementById("totalSolicitacoes");
    const totalPendentes = document.getElementById("totalPendentes");
    const totalConcluidos = document.getElementById("totalConcluidos");

    const modalExame = document.getElementById("modalExame");
    const tituloModalExame = document.getElementById("tituloModalExame");
    const conteudoModalExame = document.getElementById("conteudoModalExame");
    const btnFecharModalExame = document.getElementById("btnFecharModalExame");

    const modalSolicitacao = document.getElementById("modalSolicitacao");
    const conteudoModalSolicitacao = document.getElementById("conteudoModalSolicitacao");
    const btnFecharSolicitacao = document.getElementById("btnFecharSolicitacao");


    // 1. PESQUISA DO CATÁLOGO

    // "input" roda a cada letra digitada.
    // Procura no nome e na descrição. Diferente do acesso médico,
    // aqui os acentos contam ("ressonancia" não acha "Ressonância").
    pesquisaExames.addEventListener("input", () => {

        const termo = pesquisaExames.value
            .trim()
            .toLowerCase();

        const resultado = catalogo.filter(exame => {

            return exame.nome.toLowerCase().includes(termo) ||
                   exame.descricao.toLowerCase().includes(termo);

        });

        renderizarCatalogo(resultado);

    });


    // 2. CARDS DO CATÁLOGO DE EXAMES

    // Monta os cards do catálogo. Sem parâmetro, mostra todos;
    // a pesquisa passa só os exames encontrados.
    // Aqui cada card é criado com createElement + appendChild.
    function renderizarCatalogo(lista = catalogo) {

        listaCatalogo.innerHTML = "";

        if (lista.length === 0) {

            // Pesquisa sem resultado mostra a mensagem de nenhum exame encontrado
            catalogoVazio.hidden = false;
            return;

        }

        catalogoVazio.hidden = true;

        lista.forEach(exame => {

            const card = document.createElement("article");

            // Classe do CSS que dá o visual do card e o efeito de subir com o mouse
            card.className = "exame-card";

            card.innerHTML = `

                <span class="exame-card__icone">
                    ${exame.icone}
                </span>

                <h3>${escaparHTML(exame.nome)}</h3>

                <p>
                    ${escaparHTML(exame.descricao)}
                </p>

                <button
                    type="button"
                    class="exame-card__botao"
                    data-exame-id="${exame.id}">
                    Ver informações
                </button>

            `;

            listaCatalogo.appendChild(card);

        });

    }


    // 3. VER INFORMAÇÕES (JANELA DO CATÁLOGO)

    // Botão "Ver informações" dos cards do catálogo.
    // Um só evento na lista cuida de todos os cards (delegação de eventos).
    listaCatalogo.addEventListener("click", (evento) => {

        // Botão clicado: cada um guarda o id do exame em data-exame-id
        const botao = evento.target.closest("[data-exame-id]");

        if (!botao) {
            return;
        }

        // data-exame-id vira dataset.exameId (o traço some e vira maiúscula).
        // Todo data- vem como texto: Number() transforma em número,
        // porque no catálogo o id é número e o === compara o tipo também.
        const id = Number(botao.dataset.exameId);

        // Procura no catálogo o exame com esse id
        const exame = catalogo.find(item => item.id === id);

        if (!exame) {
            return;
        }

        // Preenche a janela com os dados do exame.
        // O ícone não usa escaparHTML porque vem do próprio catálogo (fixo).
        tituloModalExame.textContent = exame.nome;

        conteudoModalExame.innerHTML = `

            <div class="exame-card__icone">
                ${exame.icone}
            </div>

            <p>
                ${escaparHTML(exame.descricao)}
            </p>

            <p>
                ${escaparHTML(exame.detalhes)}
            </p>

        `;

        // Mostra a janela
        modalExame.hidden = false;

    });


    // 4. MINHAS SOLICITAÇÕES (TABELA E CARDS DE CIMA)

    // Monta a tabela "Minhas solicitações" e os 3 indicadores do topo.
    function renderizarSolicitacoes() {

        const solicitacoes = obterSolicitacoes();

        listaSolicitacoes.innerHTML = "";

        totalSolicitacoes.textContent = solicitacoes.length;

        // Indicadores: Pendente + Agendado contam como pendentes
        const pendentes = solicitacoes.filter(solicitacao => {

            const status = obterStatus(solicitacao.status);

            return status.texto === "Pendente" ||
                   status.texto === "Agendado";

        });

        const concluidos = solicitacoes.filter(solicitacao => {

            return obterStatus(solicitacao.status).texto === "Concluído";

        });

        totalPendentes.textContent = pendentes.length;
        totalConcluidos.textContent = concluidos.length;

        // A mensagem de vazio só aparece sem solicitações
        solicitacoesVazias.hidden = solicitacoes.length > 0;

        // index = posição do exame na lista (0, 1, 2...).
        // O botão "Ver exame" guarda essa posição em data-solicitacao-index.
        solicitacoes.forEach((solicitacao, index) => {

            // { texto, classe } do status: usado na etiqueta colorida
            const status = obterStatus(solicitacao.status);

            // Cria uma linha <tr> nova, ainda fora da página
            const linha = document.createElement("tr");

            // O || usa o primeiro valor que existir. Exames antigos podem ter
            // outros nomes de campo (id, consultaCodigo, dataSolicitacao...).
            // Sem código, cria um: EX-001, EX-002... (padStart completa com zeros)
            linha.innerHTML = `

                <td>
                    ${escaparHTML(
                        solicitacao.codigo ||
                        solicitacao.id ||
                        `EX-${String(index + 1).padStart(3, "0")}`
                    )}
                </td>

                <td>
                    ${escaparHTML(
                        solicitacao.consulta ||
                        solicitacao.consultaCodigo ||
                        solicitacao.medico ||
                        "Não informada"
                    )}
                </td>

                <td>
                    ${escaparHTML(obterNomeExames(solicitacao))}
                </td>

                <td>
                    ${formatarData(
                        solicitacao.data ||
                        solicitacao.dataSolicitacao
                    )}
                </td>

                <td>
                    <span class="status-exame ${status.classe}">
                        ${status.texto}
                    </span>
                </td>

                <td>
                    <button
                        type="button"
                        class="btn-detalhes-exame"
                        data-solicitacao-index="${index}">
                        Ver exame
                    </button>
                </td>

            `;

            // Coloca a linha pronta no fim da tabela
            listaSolicitacoes.appendChild(linha);

        });

    }


    // 5. VER EXAME (DETALHES, RESULTADO E FOTO)

    // Botão "Ver exame" da tabela (delegação de eventos).
    listaSolicitacoes.addEventListener("click", (evento) => {

        const botao = evento.target.closest("[data-solicitacao-index]");

        if (!botao) {
            return;
        }

        // Lê a posição guardada no botão (texto -> número)
        const index = Number(botao.dataset.solicitacaoIndex);

        const solicitacoes = obterSolicitacoes();

        // Pega o exame pela posição na lista: [0] é o primeiro
        const solicitacao = solicitacoes[index];

        if (!solicitacao) {
            return;
        }

        const status = obterStatus(solicitacao.status);

        conteudoModalSolicitacao.innerHTML = `

            <p>
                <strong>Código:</strong>
                ${escaparHTML(
                    solicitacao.codigo ||
                    solicitacao.id ||
                    "Não informado"
                )}
            </p>

            <p>
                <strong>Paciente:</strong>
                ${escaparHTML(SIGOH.nomePaciente(solicitacao))}
            </p>

            <p>
                <strong>Consulta:</strong>
                ${escaparHTML(
                    solicitacao.consulta ||
                    solicitacao.consultaCodigo ||
                    "Não informada"
                )}
            </p>

            <p>
                <strong>Médico responsável:</strong>
                ${escaparHTML(SIGOH.nomeMedico(solicitacao))}
            </p>

            <p>
                <strong>Exames:</strong>
                ${escaparHTML(obterNomeExames(solicitacao))}
            </p>

            <p>
                <strong>Data da solicitação:</strong>
                ${formatarData(
                    solicitacao.data ||
                    solicitacao.dataSolicitacao
                )}
            </p>

            <p>
                <strong>Status:</strong>
                <span class="status-exame ${status.classe}">
                    ${status.texto}
                </span>
            </p>

            <p>
                <strong>Observações:</strong>
                ${escaparHTML(
                    solicitacao.observacoes ||
                    solicitacao.observacao ||
                    "Nenhuma observação registrada."
                )}
            </p>

            <!-- Exame físico, resultado e foto: exames-detalhes.js -->
            ${montarDetalhesExame(solicitacao)}

        `;

        // Mostra a janela Ver exame
        modalSolicitacao.hidden = false;

    });


    // 6. FUNÇÕES GERAIS


    // DADOS DO CATÁLOGO (MOCK)

    // Mock: lista fixa de exames do hospital (não vem do localStorage).
    // O id é número; o botão "Ver informações" usa esse id.
    const catalogo = [

        {
            id: 1,
            nome: "Raio-X",
            icone: "🩻",
            descricao: "Exame de imagem utilizado para visualizar ossos e estruturas internas.",
            detalhes: "O raio-X é utilizado principalmente para avaliar fraturas, alterações ósseas e algumas condições articulares."
        },

        {
            id: 2,
            nome: "Ressonância Magnética",
            icone: "🧲",
            descricao: "Exame de imagem detalhado de tecidos, articulações e estruturas internas.",
            detalhes: "A ressonância magnética utiliza campos magnéticos para gerar imagens detalhadas de estruturas internas do corpo."
        },

        {
            id: 3,
            nome: "Tomografia Computadorizada",
            icone: "🖥️",
            descricao: "Exame que produz imagens detalhadas de diferentes partes do corpo.",
            detalhes: "A tomografia utiliza raios-X e processamento computadorizado para produzir imagens em diferentes cortes."
        },

        {
            id: 4,
            nome: "Ultrassonografia",
            icone: "📡",
            descricao: "Exame que utiliza ondas sonoras para visualizar estruturas internas.",
            detalhes: "A ultrassonografia permite avaliar tecidos e órgãos através de ondas sonoras de alta frequência."
        },

        {
            id: 5,
            nome: "Hemograma",
            icone: "🩸",
            descricao: "Exame laboratorial que avalia diferentes componentes do sangue.",
            detalhes: "O hemograma avalia células sanguíneas e auxilia na investigação de diferentes condições clínicas."
        },

        {
            id: 6,
            nome: "Densitometria Óssea",
            icone: "🦴",
            descricao: "Exame utilizado para avaliar a densidade mineral dos ossos.",
            detalhes: "A densitometria óssea auxilia na avaliação da densidade mineral óssea e no acompanhamento de condições relacionadas aos ossos."
        },

        {
            id: 7,
            nome: "Eletrocardiograma",
            icone: "❤️",
            descricao: "Exame que registra a atividade elétrica do coração.",
            detalhes: "O eletrocardiograma registra a atividade elétrica cardíaca e auxilia na avaliação do funcionamento do coração."
        },

        {
            id: 8,
            nome: "Exames Laboratoriais",
            icone: "🧪",
            descricao: "Exames realizados a partir de amostras biológicas.",
            detalhes: "Exames laboratoriais podem analisar sangue, urina e outras amostras para auxiliar na avaliação da saúde."
        }

    ];


    // UTILITÁRIOS

    // Proteção contra XSS: textos aparecem como texto, e não como HTML.
    // O & é trocado primeiro; senão, o &lt; criado depois viraria &amp;lt;.
    function escaparHTML(texto) {

        return String(texto ?? "")
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll('"', "&quot;")
            .replaceAll("'", "&#039;");

    }


    // Lê os exames pedidos pelo médico (mesma chave do examesMedico.js).
    // || [] = sem nada salvo, devolve lista vazia.
    function obterSolicitacoes() {

        try {

            return JSON.parse(
                localStorage.getItem("sigoh_solicitacoes_exames")
            ) || [];

        } catch (erro) {

            console.error("Erro ao carregar solicitações:", erro);

            return [];

        }

    }


    // AAAA-MM-DD -> DD/MM/AAAA.
    // "T00:00:00" usa o horário local; sem ele, a data podia
    // aparecer um dia antes por causa do fuso horário.
    function formatarData(data) {

        if (!data) {
            return "Não informada";
        }

        const dataObj = new Date(data + "T00:00:00");

        if (isNaN(dataObj.getTime())) {
            return data;
        }

        return dataObj.toLocaleDateString("pt-BR");

    }


    // Transforma o status salvo em texto e classe CSS (cor).
    // includes com parte da palavra aceita variações:
    // "conclu" serve para Concluído e Concluída, por exemplo.
    // Devolve um objeto: { texto, classe }.
    function obterStatus(status) {

        const valor = String(status || "Pendente").toLowerCase();

        if (
            valor.includes("conclu") ||
            valor.includes("realiz")
        ) {

            return {
                texto: "Concluído",
                classe: "status-exame--realizado"
            };

        }

        if (valor.includes("agend")) {

            return {
                texto: "Agendado",
                classe: "status-exame--agendado"
            };

        }

        if (valor.includes("cancel")) {

            return {
                texto: "Cancelado",
                classe: "status-exame--cancelado"
            };

        }

        return {
            texto: "Pendente",
            classe: "status-exame--pendente"
        };

    }


    // Junta os nomes dos exames com vírgula ("Raio-X, Hemograma").
    // Aceita formatos diferentes: lista de textos ou de objetos.
    function obterNomeExames(solicitacao) {

        if (Array.isArray(solicitacao.exames)) {

            return solicitacao.exames.map(exame => {

                if (typeof exame === "string") {
                    return exame;
                }

                return exame.nome || exame.name || "Exame";

            }).join(", ");

        }

        return solicitacao.exames ||
            solicitacao.nomeExame ||
            solicitacao.exame ||
            "Não informado";

    }


    // FECHAR JANELAS

    // As janelas desta tela usam hidden (true = escondida)
    function fecharModal(modal) {

        modal.hidden = true;

    }


    btnFecharModalExame.addEventListener("click", () => {

        fecharModal(modalExame);

    });


    btnFecharSolicitacao.addEventListener("click", () => {

        fecharModal(modalSolicitacao);

    });


    // Clique no fundo escuro (fora da janela) também fecha
    modalExame.addEventListener("click", (evento) => {

        if (evento.target === modalExame) {
            fecharModal(modalExame);
        }

    });


    modalSolicitacao.addEventListener("click", (evento) => {

        if (evento.target === modalSolicitacao) {
            fecharModal(modalSolicitacao);
        }

    });


    // Tecla Esc fecha as duas janelas
    document.addEventListener("keydown", (evento) => {

        if (evento.key === "Escape") {

            fecharModal(modalExame);
            fecharModal(modalSolicitacao);

        }

    });


    // ATUALIZAÇÃO AUTOMÁTICA

    // O evento "storage" acontece quando OUTRA aba muda o localStorage.
    // Se o médico pedir um exame em outra aba, a tabela atualiza sozinha.
    window.addEventListener("storage", (evento) => {

        if (evento.key === "sigoh_solicitacoes_exames") {
            renderizarSolicitacoes();
        }

    });


    // INICIALIZAÇÃO (FICA POR ÚLTIMO: USA TUDO ACIMA)

    // Monta a tela assim que ela abre
    renderizarCatalogo();
    renderizarSolicitacoes();

}); // fim do DOMContentLoaded
