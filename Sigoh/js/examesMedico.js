/*
   SIGOH ATENDIMENTO MÉDICO (EXAMES)
   O médico escolhe a consulta, registra o exame físico
   e solicita exames. O paciente vê tudo em exames.html.

   Ordem do roteiro:
    1. Consulta atendida
    2. Sinais vitais e antropometria
    3. Avaliação ortopédica segmentar
    4. Solicitação de exames
    5. Solicitações recentes (status, Ver, Editar, Excluir)
    6. Coluna lateral e Voltar: só HTML, sem JavaScript.
       Histórico, diagnóstico anterior e alergias são mock
       (Dados ilustrativos). Com um cadastro completo, viriam
       do prontuário do paciente escolhido no passo 1.
    Funções gerais e inicialização: no final do arquivo
*/

// Espera o HTML carregar. Tudo aqui dentro vale só neste arquivo.
document.addEventListener("DOMContentLoaded", () => {

    // ELEMENTOS DA TELA
    // Ficam no topo: as próximas partes usam esses elementos.

    const peso = document.getElementById("peso");
    const altura = document.getElementById("altura");
    const imc = document.getElementById("imc");

    const pressao = document.getElementById("pressao");
    const frequencia = document.getElementById("frequencia");

    const segmento = document.getElementById("segmento");
    const mobilidade = document.getElementById("mobilidade");
    const inspecao = document.getElementById("inspecao");
    const testes = document.getElementById("testes");
    const forca = document.getElementById("forca");
    const dor = document.getElementById("dor");

    const buscarExame = document.getElementById("buscarExame");
    const catalogoExames = document.getElementById("catalogoExames");
    const contadorExames = document.getElementById("contadorExames");

    const justificativa = document.getElementById("justificativa");
    const observacoesExames = document.getElementById("observacoesExames");

    const resultado = document.getElementById("resultado");

    const consultaExame = document.getElementById("consultaExame");

    const avisoEdicao = document.getElementById("avisoEdicao");
    const btnSolicitar = document.getElementById("solicitarExames");
    const btnLimparSolicitacao =
        document.getElementById("limparSolicitacao");

    const modalVerExame = document.getElementById("modalVerExame");
    const conteudoVerExame = document.getElementById("conteudoVerExame");

    const listaSolicitacoes =
        document.getElementById("listaSolicitacoesMedico");

    const solicitacoesVazias =
        document.getElementById("solicitacoesVazias");

    // 1. CONSULTA ATENDIDA
    // O médico escolhe a consulta, e o topo da página muda:
    // paciente, idade, médico, iniciais (ex.: "CR") e status.
    // Hoje a lista mostra TODAS as consultas salvas no navegador.
    // Com banco de dados, mostraria só as do médico que acessou.

    // Coloca na lista o atendimento demonstrativo
    // e as consultas que não foram canceladas
    function preencherConsultas() {

        consultaExame.add(new Option(
            `Demonstração - ${pacienteDemonstrativo.nome}`,
            pacienteDemonstrativo.consulta
        ));

        SIGOH.consultas()
            .filter(consulta => !SIGOH.foiCancelada(consulta))
            .forEach(consulta => consultaExame.add(new Option(
                `${SIGOH.nomePaciente(consulta)} - ` +
                `${SIGOH.formatarData(consulta.data)} às ${consulta.horario} - ` +
                SIGOH.nomeMedico(consulta),
                consulta.codigo
            )));

    }

    // Calcula a idade pela data de nascimento
    function calcularIdade(nascimento) {

        // "1990-05-10" vira [1990, 5, 10]. Desestruturação: cada número
        // vai para uma variável. map(Number) transforma texto em número.
        const [ano, mes, dia] = nascimento.split("-").map(Number);
        const hoje = new Date();

        let idade = hoje.getFullYear() - ano;

        // Diminui 1 se a pessoa ainda não fez aniversário este ano
        if (
            hoje.getMonth() + 1 < mes ||
            (hoje.getMonth() + 1 === mes && hoje.getDate() < dia)
        ) {
            idade--;
        }

        return idade;

    }

    // Define o médico e o paciente do atendimento.
    // "exame" só é enviado na edição. Ele é usado quando
    // a consulta do exame foi excluída.
    function mostrarAtendimento(codigoConsulta, exame = null) {

        const consulta = SIGOH.consultas()
            .find(item => item.codigo === codigoConsulta);

        let status = "Em Atendimento";

        // Consulta real (ou exame de uma consulta que foi excluída):
        // busca paciente e médico nos cadastros. Senão, usa o mock.
        if (consulta || (exame && codigoConsulta !== pacienteDemonstrativo.consulta)) {

            // origem = de onde vêm os dados: a consulta ou, se ela foi
            // excluída, o próprio exame (que guardou os mesmos campos)
            const origem = consulta || exame;

            // Cadastro completo do paciente (para idade e sexo)
            const cadastro = SIGOH.buscarPaciente(origem);

            // Troca o médico e o paciente do atendimento atual.
            // Eles são usados depois, ao salvar o exame.
            medico = {
                id: origem.medicoId || null,
                nome: SIGOH.nomeMedico(origem),
                crm: origem.crm,
                especialidade: origem.especialidade
            };

            paciente = {
                id: origem.pacienteId || null,
                nome: SIGOH.nomePaciente(origem),
                // Só calcula a idade se o cadastro tiver data de nascimento
                idade: cadastro?.nascimento
                    ? calcularIdade(cadastro.nascimento)
                    : null,
                sexo: cadastro?.sexo,
                convenio: "Não informado",
                consulta: codigoConsulta
            };

            // Status da etiqueta do topo (ex.: "Em atendimento")
            status = consulta ? consulta.status : "Consulta excluída";

        } else {

            // Opção "Demonstração": usa os dados de exemplo (mock)
            medico = medicoDemonstrativo;
            paciente = pacienteDemonstrativo;

        }

        // Atalho para escrever um texto em um elemento da tela
        const mostrar = (id, texto) => {
            document.getElementById(id).textContent = texto;
        };

        mostrar("nomePaciente", paciente.nome);
        mostrar("dadosPaciente", paciente.sexo
            ? `${paciente.idade} anos • ${paciente.sexo}`
            : "Sem cadastro completo"
        );
        mostrar("convenioPaciente", paciente.convenio);
        mostrar("codigoConsulta", paciente.consulta);
        mostrar("statusConsulta", status);

        mostrar("nomeMedicoAtual", medico.nome);
        mostrar("dadosMedicoAtual",
            `Médico • ${medico.especialidade} • CRM ${medico.crm}`
        );
        // Iniciais do médico: "Dr. Carlos Ribeiro" -> "CR"
        // Exemplo: "Dra. Sofia Espanha" -> "SE"
        mostrar("avatarMedico", medico.nome
            .replace(/^Dra?\.?\s+/i, "") // Tira "Dr." ou "Dra." do começo: "Sofia Espanha"
            .split(/\s+/)                  // Separa nos espaços: ["Sofia", "Espanha"]
            .slice(0, 2)                   // Fica com as 2 primeiras palavras
            .map(parte => parte[0])        // Pega a 1ª letra de cada: ["S", "E"]
            .join("")                      // Junta sem nada no meio: "SE"
            .toUpperCase()                 // Deixa maiúsculo (ex.: "liz" -> "L")
        );

    }

    // Limpa os campos para não misturar dados de pacientes diferentes
    consultaExame.addEventListener("change", () => {

        mostrarAtendimento(consultaExame.value);
        limparSolicitacao();
        preencherExameFisico({});

    });

    // 2. SINAIS VITAIS E ANTROPOMETRIA
    // Peso, altura, IMC, pressão arterial e frequência cardíaca.

    // As setinhas de subir e descer vêm do HTML: type="number".
    // step="0.1" (peso) e step="0.01" (altura) = quanto cada clique muda.
    // Pressão e frequência não têm JavaScript aqui: só são digitadas
    // e depois lidas ao salvar (lerExameFisico, no passo 3).

    // IMC calculado sozinho: IMC = peso / (altura x altura).
    // Ex.: 70 / (1.88 x 1.88) = 19.81. toFixed(2) = 2 casas decimais.
    // O campo IMC é readonly no HTML: não dá para digitar nele.
    function calcularIMC() {

        // Os campos devolvem texto: Number() transforma em número

        const pesoValor = Number(peso.value);
        const alturaValor = Number(altura.value);

        // Só calcula com peso e altura preenchidos (evita dividir por zero)
        if (pesoValor > 0 && alturaValor > 0) {

            imc.value = (
                pesoValor / (alturaValor * alturaValor)
            ).toFixed(2);

        } else {

            imc.value = "";

        }

    }

    // "input" = roda a cada número digitado ou a cada clique nas setinhas
    peso.addEventListener("input", calcularIMC);
    altura.addEventListener("input", calcularIMC);

    // 3. AVALIAÇÃO ORTOPÉDICA SEGMENTAR
    // Segmento, mobilidade, dor, inspeção, testes e força.
    // Botões: Limpar Campos e Salvar Exame Físico.

    // Os campos são só digitados (ou escolhidos, no caso do segmento).
    // As funções abaixo leem, conferem e preenchem esses campos
    // junto com os sinais vitais do passo 2.


    // Lê os campos do exame físico
    // Junta os campos em um objeto com duas partes:
    // sinaisVitais (números) e avaliacao (textos).
    // || null = campo vazio vira null.
    function lerExameFisico() {

        return {

            sinaisVitais: {

                peso: peso.value || null,

                altura: altura.value || null,

                imc: imc.value || null,

                pressao: pressao.value || null,

                frequenciaCardiaca: frequencia.value || null

            },

            avaliacao: {

                dor: dor.value.trim(),

                segmento: segmento.value,

                mobilidade: mobilidade.value,

                inspecao: inspecao.value,

                testes: testes.value,

                forca: forca.value

            }

        };

    }

    // Verifica se pelo menos um campo foi preenchido
    // Object.values pega os valores do objeto; some(Boolean) responde
    // se algum deles não está vazio.
    function exameFisicoPreenchido() {

        const { sinaisVitais, avaliacao } = lerExameFisico();

        return [
            ...Object.values(sinaisVitais),
            ...Object.values(avaliacao)
        ].some(Boolean);

    }

    // Preenche os campos. Com um objeto vazio ({}), limpa todos.
    // { sinaisVitais = {}, avaliacao = {} } é desestruturação com valor
    // padrão: se a parte não existir, usa um objeto vazio.
    function preencherExameFisico({ sinaisVitais = {}, avaliacao = {} }) {

        peso.value = sinaisVitais.peso || "";
        altura.value = sinaisVitais.altura || "";
        imc.value = sinaisVitais.imc || "";

        pressao.value = sinaisVitais.pressao || "";
        frequencia.value = sinaisVitais.frequenciaCardiaca || "";

        dor.value = avaliacao.dor || "";
        segmento.value = avaliacao.segmento || "";
        mobilidade.value = avaliacao.mobilidade || "";
        inspecao.value = avaliacao.inspecao || "";
        testes.value = avaliacao.testes || "";
        forca.value = avaliacao.forca || "";

    }

    // BOTÃO LIMPAR CAMPOS

    document
        .getElementById("limparExameFisico")
        .addEventListener("click", () => {

            preencherExameFisico({});

        });

    // BOTÃO SALVAR EXAME FÍSICO

    document
        .getElementById("salvarExameFisico")
        .addEventListener("click", () => {

            // Durante a edição, salva no exame que está sendo editado
            if (codigoEmEdicao) {

                const atualizou = atualizarSolicitacao(codigoEmEdicao, {
                    exameFisico: lerExameFisico()
                });

                alert(atualizou
                    ? "Exame físico atualizado com sucesso!"
                    : "Exame não encontrado."
                );

                return;

            }

            // Fora da edição: salva o exame físico separado, em
            // sigoh_exames_fisicos. ...lerExameFisico() (spread) copia
            // sinaisVitais e avaliacao para dentro do registro.
            const registro = {

                id: "EF-" + Date.now(),

                paciente: paciente.nome,

                consulta: paciente.consulta,

                medico: medico.nome,

                crm: medico.crm,

                data: SIGOH.hoje(),

                ...lerExameFisico()

            };

            const lista = obterDados(CHAVE_EXAMES_FISICOS);

            lista.unshift(registro);

            salvarDados(CHAVE_EXAMES_FISICOS, lista);

            alert("Exame físico salvo com sucesso!");

        });

    // 4. SOLICITAÇÃO DE EXAMES
    // Buscar, marcar os exames, justificativa, observações,
    // resultado e os botões Limpar Seleção e Enviar Solicitação.

    // Justificativa, observações e resultado são só digitados.
    // São lidos ao enviar. O resultado pode ficar para depois:
    // o médico volta em Editar e escreve quando o exame sair.

    // BUSCAR EXAME (FILTRA ENQUANTO DIGITA)

    buscarExame.addEventListener("input", () => {

        renderizarCatalogo(buscarExame.value);

    });

    // CATÁLOGO: MARCAR OS EXAMES (CAIXINHAS)

    // Monta o catálogo com uma caixa de seleção (checkbox) por exame.
    // O filtro vem do campo "Buscar exame". Vazio = mostra todos.
    function renderizarCatalogo(filtro = "") {

        catalogoExames.innerHTML = "";

        const encontrados = exames.filter(exame =>
            exame.nome.toLowerCase().includes(filtro.toLowerCase())
        );

        if (encontrados.length === 0) {

            catalogoExames.innerHTML = `
                <p class="mensagem-vazia">
                    Nenhum exame encontrado.
                </p>
            `;

            return;

        }

        encontrados.forEach(exame => {

            // Mantém marcado o que já estava escolhido (ex.: ao pesquisar)
            const selecionado =
                examesSelecionados.includes(exame.nome);

            // <label> deixa o card inteiro clicável: clicar no texto
            // também marca a caixinha que está dentro dele
            const item = document.createElement("label");

            // Já marcado? Recebe também a classe "selecionado" (fundo azul)
            item.className =
                "exame-opcao" +
                (selecionado ? " selecionado" : "");

            // A caixinha já nasce marcada (checked) se estava escolhida
            item.innerHTML = `
                <input
                    type="checkbox"
                    ${selecionado ? "checked" : ""}
                >

                <div>
                    <strong>${exame.nome}</strong>
                    <small>${exame.descricao}</small>
                </div>
            `;

            // Pega a caixinha que acabou de ser criada dentro do card
            const checkbox = item.querySelector("input");

            // Marcar: entra na lista. Desmarcar: sai da lista (filter).
            // classList.toggle muda a cor do card conforme a seleção.
            checkbox.addEventListener("change", () => {

                // checked = true se a caixinha acabou de ser MARCADA
                if (checkbox.checked) {

                    // Coloca na lista só se ainda não estiver (não repete)
                    if (!examesSelecionados.includes(exame.nome)) {
                        examesSelecionados.push(exame.nome);
                    }

                } else {

                    // DESMARCADA: cria uma lista sem esse exame
                    examesSelecionados =
                        examesSelecionados.filter(
                            nome => nome !== exame.nome
                        );

                }

                // toggle com true coloca a classe; com false, tira.
                // É o que deixa o card azul ou normal.
                item.classList.toggle(
                    "selecionado",
                    checkbox.checked
                );

                atualizarContador();

            });

            // Coloca o card pronto no catálogo da página
            catalogoExames.appendChild(item);

        });

        // Mostra o número certo assim que o catálogo é montado
        atualizarContador();

    }

    // CONTADOR DE EXAMES SELECIONADOS

    // Número de exames marcados, mostrado na faixa "Exames selecionados"
    function atualizarContador() {

        contadorExames.textContent =
            examesSelecionados.length;

    }

    // BOTÃO LIMPAR SELEÇÃO

    // Limpa a parte de solicitação (o exame físico tem botão próprio)
    function limparSolicitacao() {

        examesSelecionados = [];

        justificativa.value = "";
        observacoesExames.value = "";
        resultado.value = "";
        buscarExame.value = "";

        renderizarCatalogo();

    }

    // Durante a edição, este botão funciona como "Cancelar Edição"
    btnLimparSolicitacao.addEventListener("click", () => {

        if (codigoEmEdicao) {
            sairDaEdicao();
        } else {
            limparSolicitacao();
        }

    });

    // BOTÃO ENVIAR SOLICITAÇÃO

    document
        .getElementById("solicitarExames")
        .addEventListener("click", () => {

            // Validações: precisa de pelo menos um exame e da justificativa
            if (examesSelecionados.length === 0) {

                alert("Selecione pelo menos um exame.");

                return;

            }

            if (!justificativa.value.trim()) {

                alert("Informe a justificativa clínica.");

                justificativa.focus();

                return;

            }

            // Se estiver editando, atualiza a solicitação existente
            if (codigoEmEdicao) {

                const atualizou = atualizarSolicitacao(codigoEmEdicao, {
                    exames: [...examesSelecionados],
                    justificativa: justificativa.value.trim(),
                    observacoes: observacoesExames.value.trim(),
                    resultado: resultado.value.trim(),
                    exameFisico: lerExameFisico()
                });

                sairDaEdicao();

                alert(atualizou
                    ? "Exame atualizado com sucesso!"
                    : "Exame não encontrado."
                );

                return;

            }

            // Código do exame: EX-ano-6 últimos números do horário atual.
            // getTime() são os milissegundos desde 1970, então muda sempre.
            const agora = new Date();

            const codigo =
                "EX-" +
                agora.getFullYear() +
                "-" +
                String(agora.getTime()).slice(-6);

            // Novo exame. Os IDs ligam o exame ao paciente, ao médico e à
            // consulta. Alguns campos têm dois nomes (codigo/id, consulta/
            // consultaCodigo) para as telas antigas continuarem funcionando.
            const solicitacao = {

                codigo: codigo,
                id: codigo,

                pacienteId: paciente.id || null,
                paciente: paciente.nome,
                pacienteNome: paciente.nome,

                consulta: paciente.consulta,
                consultaCodigo: paciente.consulta,

                medicoId: medico.id || null,
                medico: medico.nome,
                crm: medico.crm,
                especialidade: medico.especialidade,

                exames: [...examesSelecionados],

                data: SIGOH.hoje(),

                dataSolicitacao: SIGOH.hoje(),

                status: "Pendente",

                justificativa: justificativa.value.trim(),

                observacoes: observacoesExames.value.trim(),

                resultado: resultado.value.trim(),

                // Guarda o exame físico junto da solicitação
                exameFisico: exameFisicoPreenchido()
                    ? lerExameFisico()
                    : null

            };

            const lista = obterDados(CHAVE_SOLICITACOES);

            // unshift coloca no COMEÇO da lista: o mais novo aparece primeiro
            lista.unshift(solicitacao);

            salvarDados(CHAVE_SOLICITACOES, lista);

            alert(
                "Solicitação enviada com sucesso!\n\n" +
                "Código: " + codigo
            );

            limparSolicitacao();
            renderizarSolicitacoes();

        });

    // 5. SOLICITAÇÕES RECENTES
    // Tabela com status, e os botões Ver, Editar e Excluir.

    // TABELA
    // Monta a tabela "Solicitações Recentes"
    function renderizarSolicitacoes() {

        // Lê os exames salvos no localStorage
        const lista = obterDados(CHAVE_SOLICITACOES);

        // Apaga as linhas antigas, para não repetir ao montar de novo
        listaSolicitacoes.innerHTML = "";

        // Sem exames: mostra "Nenhuma solicitação registrada" e para.
        // Aqui a mensagem aparece/some com style.display (não com hidden).
        if (lista.length === 0) {

            solicitacoesVazias.style.display = "block";

            return;

        }

        solicitacoesVazias.style.display = "none";

        // Uma linha da tabela para cada exame
        lista.forEach(solicitacao => {

            const tr = document.createElement("tr");

            // Lista de exames vira texto: ["Raio-X", "Hemograma"] ->
            // "Raio-X, Hemograma". Se não for lista (formato antigo),
            // usa o texto salvo ou "—".
            const examesTexto = Array.isArray(solicitacao.exames)
                ? solicitacao.exames.join(", ")
                : solicitacao.exames || "—";

            // Usa o primeiro campo de data que existir (exames antigos
            // usam dataSolicitacao)
            const data =
                solicitacao.data ||
                solicitacao.dataSolicitacao ||
                "";

            tr.innerHTML = `
                <td>
                    ${solicitacao.codigo || solicitacao.id || "—"}
                </td>

                <td>
                    ${SIGOH.escapar(SIGOH.nomePaciente(solicitacao))}
                </td>

                <td>
                    ${examesTexto}
                </td>

                <td>
                    ${formatarData(data)}
                </td>

                <td>
                    <!-- STATUS: lista de opções com a cor do status atual -->
                    <select
                        class="status-badge ${
                            normalizarStatus(solicitacao.status)
                        }"
                        data-codigo="${codigoDe(solicitacao)}"
                        aria-label="Status do exame"
                    >
                        ${opcoesStatus(solicitacao.status)}
                    </select>
                </td>

                <td>
                    <!-- data-acao = o que fazer; data-codigo = qual exame -->
                    <div class="exame-acoes">
                        <button type="button" data-acao="ver"
                            data-codigo="${codigoDe(solicitacao)}">Ver</button>
                        <button type="button" data-acao="editar"
                            data-codigo="${codigoDe(solicitacao)}">Editar</button>
                        <button type="button" data-acao="excluir"
                            class="acao-excluir"
                            data-codigo="${codigoDe(solicitacao)}">Excluir</button>
                    </div>
                </td>
            `;

            listaSolicitacoes.appendChild(tr);

        });

    }

    // MUDAR STATUS (LISTA DE OPÇÕES NA TABELA)
    // Classe CSS (cor) de cada status. "" = cor padrão (Pendente).
    function normalizarStatus(status) {

        // Sem status: cor padrão
        if (!status) return "";

        // Minúsculas, para "Concluído" e "concluído" darem o mesmo resultado
        const texto = status.toLowerCase();

        // Procura só um pedaço da palavra: "conclu" serve para
        // Concluído e Concluída. Sem acento, o "í" não atrapalha.
        if (
            texto.includes("conclu") ||
            texto.includes("realizado")
        ) {
            return "concluido";
        }

        // return sai da função: o primeiro que combinar é o que vale
        if (texto.includes("cancel")) return "cancelado";
        if (texto.includes("agend")) return "agendado";

        // Pendente (ou outro): sem classe extra = amarelo do .status-badge
        return "";

    }

    // Monta as opções de status e deixa a atual selecionada
    function opcoesStatus(statusAtual) {

        return ["Pendente", "Agendado", "Concluído", "Cancelado"]
            .map(status => `
                <option ${status === statusAtual ? "selected" : ""}>
                    ${status}
                </option>
            `).join("");

    }

    // MUDAR STATUS: salva assim que o médico escolhe a opção.
    // "change" = o valor da lista mudou. Delegação de eventos:
    // um evento na tabela para as listas de todas as linhas.
    listaSolicitacoes.addEventListener("change", evento => {

        // A lista de status que mudou (cada uma guarda o código do exame)
        const campo = evento.target.closest("select[data-codigo]");

        if (!campo) return;

        // Muda só o status desse exame. atualizarSolicitacao salva no
        // localStorage e monta a tabela de novo (a cor muda junto).
        // O paciente vê o novo status na tela dele.
        atualizarSolicitacao(campo.dataset.codigo, {
            status: campo.value
        });

    });

    // BOTÃO VER (JANELA COM DETALHES, RESULTADO E FOTO)
    // VER
    // Janela "Detalhes do exame". montarDetalhesExame fica no
    // exames-detalhes.js (o mesmo que a tela do paciente usa).
    function verSolicitacao(solicitacao) {

        conteudoVerExame.innerHTML = `
            <p><strong>Código:</strong>
                ${escaparTextoExame(codigoDe(solicitacao))}</p>
            <p><strong>Paciente:</strong>
                ${escaparTextoExame(SIGOH.nomePaciente(solicitacao))}</p>
            <p><strong>Consulta:</strong>
                ${escaparTextoExame(solicitacao.consulta)}</p>
            <p><strong>Médico responsável:</strong>
                ${escaparTextoExame(SIGOH.nomeMedico(solicitacao))}</p>
            <p><strong>Exames:</strong>
                ${escaparTextoExame(
                    [].concat(solicitacao.exames || []).join(", ")
                )}</p>
            <p><strong>Data:</strong>
                ${formatarData(solicitacao.data)}</p>
            <p><strong>Status:</strong>
                ${escaparTextoExame(solicitacao.status || "Pendente")}</p>
            <p><strong>Observações:</strong>
                ${escaparTextoExame(
                    solicitacao.observacoes || "Nenhuma observação registrada."
                )}</p>

            ${montarDetalhesExame(solicitacao, true)}
        `;
        // montarDetalhesExame (exames-detalhes.js) monta exame físico,
        // resultado e foto. true = acesso do médico: ele sempre vê o
        // texto do resultado; a foto só aparece com o exame Concluído.

        // Mostra a janela
        modalVerExame.hidden = false;

    }

    // Três jeitos de fechar a janela: botão X, clique fora e tecla Esc
    function fecharVerExame() {

        modalVerExame.hidden = true;

    }

    document
        .getElementById("btnFecharVerExame")
        .addEventListener("click", fecharVerExame);

    // Clique no fundo escuro: evento.target é a própria janela de fundo.
    // Clique no conteúdo: target é outro elemento, então não fecha.
    modalVerExame.addEventListener("click", evento => {

        if (evento.target === modalVerExame) fecharVerExame();

    });

    // "keydown" = tecla apertada. evento.key diz qual: "Escape" = Esc
    document.addEventListener("keydown", evento => {

        if (evento.key === "Escape") fecharVerExame();

    });

    // BOTÃO EDITAR (USA O FORMULÁRIO DE CIMA)
    // EDITAR: carrega os dados no formulário da própria página
    // Não abre outra janela: reaproveita o formulário desta página.
    // codigoEmEdicao diferente de null = modo de edição.
    function editarSolicitacao(solicitacao) {

        codigoEmEdicao = codigoDe(solicitacao);

        examesSelecionados = [].concat(solicitacao.exames || []);
        justificativa.value = solicitacao.justificativa || "";
        observacoesExames.value = solicitacao.observacoes || "";
        resultado.value = solicitacao.resultado || "";
        buscarExame.value = "";

        preencherExameFisico(buscarExameFisico(solicitacao));
        renderizarCatalogo();

        // Mostra a consulta do exame e impede a troca durante a edição
        consultaExame.value = solicitacao.consulta;
        consultaExame.disabled = true;
        mostrarAtendimento(solicitacao.consulta, solicitacao);

        avisoEdicao.textContent =
            `Editando o exame ${codigoEmEdicao}. ` +
            'Ao terminar, clique em "Salvar Alterações".';
        // Mostra o aviso azul de edição (tira o hidden)
        avisoEdicao.hidden = false;

        btnSolicitar.textContent = "Salvar Alterações";
        btnLimparSolicitacao.textContent = "Cancelar Edição";

        avisoEdicao.scrollIntoView({ behavior: "smooth", block: "center" });

    }

    // Volta ao modo normal: limpa tudo e restaura os textos dos botões
    function sairDaEdicao() {

        codigoEmEdicao = null;

        limparSolicitacao();
        preencherExameFisico({});

        // Se a consulta não está mais na lista, volta para a demonstração
        consultaExame.disabled = false;

        if (consultaExame.selectedIndex === -1) {
            consultaExame.value = pacienteDemonstrativo.consulta;
        }

        mostrarAtendimento(consultaExame.value);

        // Esconde o aviso de edição
        avisoEdicao.hidden = true;

        btnSolicitar.textContent = "Enviar Solicitação";
        btnLimparSolicitacao.textContent = "Limpar Seleção";

    }

    // BOTÃO EXCLUIR
    // EXCLUIR
    // Cria uma lista sem esse exame (filter) e salva
    function excluirSolicitacao(codigo) {

        if (!confirm(`Deseja realmente excluir o exame ${codigo}?`)) return;

        // Tudo em um comando só: lê a lista, cria outra SEM esse exame
        // (filter com !==) e salva a lista nova no lugar da antiga
        salvarDados(
            CHAVE_SOLICITACOES,
            obterDados(CHAVE_SOLICITACOES)
                .filter(item => codigoDe(item) !== codigo)
        );

        // Se o exame excluído estava sendo editado, sai da edição
        // (senão o formulário ficaria editando um exame que não existe)
        if (codigoEmEdicao === codigo) sairDaEdicao();

        // Monta a tabela de novo, já sem o exame
        renderizarSolicitacoes();

        alert("Exame excluído com sucesso!");

    }

    // CLIQUES NOS BOTÕES DA TABELA
    // Cliques nos botões da tabela
    // Delegação de eventos: um evento na tabela para os botões
    // Ver, Editar e Excluir de todas as linhas.
    listaSolicitacoes.addEventListener("click", evento => {

        // Procura o botão clicado (ou o botão em volta do que foi clicado)
        const botao = evento.target.closest("button[data-acao]");

        // O clique não foi em um botão de ação
        if (!botao) return;

        // Desestruturação: lê data-acao e data-codigo do botão de uma vez
        const { acao, codigo } = botao.dataset;

        // Busca o exame no localStorage (lido de novo, sempre atualizado)
        const solicitacao = localizarSolicitacao(codigo);

        // O exame pode ter sido excluído em outra aba
        if (!solicitacao) {
            alert("Exame não encontrado.");
            renderizarSolicitacoes();
            return;
        }

        if (acao === "ver") verSolicitacao(solicitacao);
        if (acao === "editar") editarSolicitacao(solicitacao);
        if (acao === "excluir") excluirSolicitacao(codigo);

    });

    // FUNÇÕES GERAIS
    // Apoio da tabela, dados de exemplo, chaves, catálogo e localStorage.

    // APOIO DA TABELA

    // AAAA-MM-DD -> DD/MM/AAAA (split separa pelo "-")
    function formatarData(data) {

        if (!data) return "—";

        const partes = data.split("-");

        if (partes.length === 3) {

            return `${partes[2]}/${partes[1]}/${partes[0]}`;

        }

        return data;

    }

    // Exames antigos podem ter só "id": usa o que existir
    function codigoDe(solicitacao) {

        return solicitacao.codigo || solicitacao.id;

    }

    // Lê de novo do localStorage e procura o exame pelo código
    function localizarSolicitacao(codigo) {

        return obterDados(CHAVE_SOLICITACOES)
            .find(item => codigoDe(item) === codigo);

    }

    // Altera somente os campos recebidos em "alteracoes"
    function atualizarSolicitacao(codigo, alteracoes) {

        const lista = obterDados(CHAVE_SOLICITACOES);
        const solicitacao = lista.find(item => codigoDe(item) === codigo);

        if (!solicitacao) return false;

        // Object.assign copia os campos de "alteracoes" para o exame.
        // Ex.: { status: "Concluído" } muda só o status.
        Object.assign(solicitacao, alteracoes);

        salvarDados(CHAVE_SOLICITACOES, lista);
        renderizarSolicitacoes();

        return true;

    }

    // DADOS DEMONSTRATIVOS DO MÉDICO E PACIENTE

    // Mock: usados quando a opção "Demonstração" está escolhida
    const medicoDemonstrativo = {
        nome: "Dr. Carlos Ribeiro",
        crm: "54321",
        especialidade: "Ortopedista"
    };

    const pacienteDemonstrativo = {
        nome: "Ana Paula Mendonça",
        idade: 42,
        sexo: "Feminino",
        convenio: "Unimed Nacional",
        consulta: "#2024-08-0047"
    };

    // Médico e paciente do atendimento atual.
    // Mudam quando outra consulta é escolhida.
    let medico = medicoDemonstrativo;
    let paciente = pacienteDemonstrativo;

    // CHAVES DO LOCALSTORAGE

    // Mesma chave lida pelo exames.js: é assim que o paciente vê os exames
    const CHAVE_SOLICITACOES = "sigoh_solicitacoes_exames";
    const CHAVE_EXAMES_FISICOS = "sigoh_exames_fisicos";

    // CATÁLOGO

    // Mock: lista fixa de exames que o médico pode marcar
    const exames = [
        {
            nome: "Raio-X",
            descricao: "Radiografia para avaliação óssea e articular."
        },
        {
            nome: "Ressonância Magnética",
            descricao: "Avaliação detalhada de tecidos e articulações."
        },
        {
            nome: "Tomografia Computadorizada",
            descricao: "Imagens detalhadas das estruturas anatômicas."
        },
        {
            nome: "Ultrassonografia",
            descricao: "Avaliação de tecidos moles e estruturas."
        },
        {
            nome: "Hemograma",
            descricao: "Avaliação geral das células sanguíneas."
        },
        {
            nome: "Densitometria Óssea",
            descricao: "Avaliação da densidade mineral óssea."
        },
        {
            nome: "Eletrocardiograma",
            descricao: "Registro da atividade elétrica cardíaca."
        },
        {
            nome: "Exames Laboratoriais",
            descricao: "Exames laboratoriais complementares."
        }
    ];

    // Nomes dos exames marcados no catálogo (ex.: ["Raio-X", "Hemograma"])
    let examesSelecionados = [];

    // Código da solicitação em edição (null = nova solicitação)
    let codigoEmEdicao = null;

    // LOCALSTORAGE

    // Lê uma lista do localStorage. Sem nada salvo, devolve [].
    function obterDados(chave) {

        try {
            return JSON.parse(localStorage.getItem(chave)) || [];
        } catch (erro) {
            console.error("Erro ao ler dados:", erro);
            return [];
        }

    }

    // Salva a lista como texto JSON
    function salvarDados(chave, dados) {

        localStorage.setItem(
            chave,
            JSON.stringify(dados)
        );

    }

    // INICIALIZAÇÃO (fica por último: usa tudo acima)

    // Monta a tela assim que ela abre
    preencherConsultas();

    mostrarAtendimento(consultaExame.value);

    renderizarCatalogo();

    renderizarSolicitacoes();

}); // fim do DOMContentLoaded