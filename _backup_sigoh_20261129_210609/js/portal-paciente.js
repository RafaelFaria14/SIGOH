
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

// Recupera os dados do paciente
function carregarPaciente() {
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
    localStorage.setItem(
        "sigoh_portal_paciente",
        JSON.stringify(paciente)
    );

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

// Inicialização
atualizarPerfil();
