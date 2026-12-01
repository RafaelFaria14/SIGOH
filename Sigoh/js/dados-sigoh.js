/* =========================================
   SIGOH - DADOS COMPARTILHADOS
   Funções usadas pelas telas para ler os
   dados salvos no localStorage.
========================================= */

const SIGOH = {

    // Lê uma lista do localStorage.
    // Se não existir ou estiver com erro, devolve uma lista vazia.
    ler(chave) {
        try {
            const dados = JSON.parse(localStorage.getItem(chave));
            return Array.isArray(dados) ? dados : [];
        } catch (erro) {
            console.error("Erro ao ler " + chave, erro);
            return [];
        }
    },

    pacientes() {
        return this.ler("sigoh_pacientes");
    },

    medicos() {
        return this.ler("sigoh_medicos");
    },

    consultas() {
        return this.ler("sigoh_consultas_paciente");
    },

    exames() {
        return this.ler("sigoh_solicitacoes_exames");
    },

    // Encontra o paciente de uma consulta ou de um exame pelo ID
    buscarPaciente(item) {
        return this.pacientes()
            .find(p => item.pacienteId && p.id === item.pacienteId);
    },

    // Mostra o nome atual do cadastro.
    // Se o cadastro foi excluído, usa o nome salvo no item.
    nomePaciente(item) {
        return this.buscarPaciente(item)?.nome ||
            item.paciente || "Paciente demonstrativo";
    },

    nomeMedico(item) {
        const cadastro = this.medicos()
            .find(m => item.medicoId && m.id === item.medicoId);

        return cadastro?.nome || item.medico || "Não informado";
    },

    // Verifica se a consulta foi cancelada
    foiCancelada(consulta) {
        return ["Cancelada", "Cancelamento solicitado"]
            .includes(consulta.status);
    },

    // Data de hoje no horário local, no formato AAAA-MM-DD
    hoje() {
        const data = new Date();
        const mes = String(data.getMonth() + 1).padStart(2, "0");
        const dia = String(data.getDate()).padStart(2, "0");

        return `${data.getFullYear()}-${mes}-${dia}`;
    },

    // Transforma AAAA-MM-DD em DD/MM/AAAA
    formatarData(data) {
        return data ? data.split("-").reverse().join("/") : "Não informada";
    },

    // Faz os textos digitados aparecerem como texto, e não como HTML
    escapar(valor) {
        return String(valor ?? "")
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll('"', "&quot;")
            .replaceAll("'", "&#039;");
    }
};
