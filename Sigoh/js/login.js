
// ============================================================
// LOGIN SIGOH — CONTROLE DA TELA DE AUTENTICAÇÃO
// ============================================================


// [PERGUNTA: ONDE O SISTEMA IDENTIFICA OS PERFIS?]
// Localiza os botões Médico, Administrador e Paciente.
const botoesPerfil = document.querySelectorAll('.btn-profile');

// Localiza os outros elementos usados nesta tela.
const formLogin = document.querySelector('.auth-form');
const seletor = document.querySelector('.profile-selector');
const labelEmail = document.getElementById('label-email');
const inputEmail = document.getElementById('email');

// Perfil que já começa selecionado na tela.
let perfilSelecionado = 'medico';


// [PERGUNTA: ONDE ESTÃO CONFIGURADOS OS PLACEHOLDERS?]
// Aqui estão os textos específicos de cada perfil.
const perfis = {
    medico: {
        label: 'E-mail Corporativo',
        placeholder: 'medico@hospital.com.br'
    },
    administrador: {
        label: 'E-mail Corporativo',
        placeholder: 'administrador@hospital.com.br'
    },
    paciente: {
        label: 'E-mail do Paciente',
        placeholder: 'paciente@email.com'
    }
};


// [PERGUNTA: ONDE ACONTECE A TROCA DE PERFIL?]
// Detecta o clique e identifica qual perfil foi escolhido.
botoesPerfil.forEach((botao, index) => {
    botao.addEventListener('click', () => {

        perfilSelecionado = botao.dataset.perfil;


        // [PERGUNTA: COMO O BOTÃO ANTERIOR PERDE A SELEÇÃO?]
        botoesPerfil.forEach(btn => {
            btn.classList.remove('active');
        });


        // [PERGUNTA: COMO O BOTÃO CLICADO FICA DESTACADO?]
        botao.classList.add('active');


        // [PERGUNTA: ONDE ACONTECE O MOVIMENTO DESLIZANTE?]
        // Envia a posição ao CSS.
        // CONTINUA NO CSS: procurar --perfil-index, transform e transition.
        seletor.style.setProperty('--perfil-index', index);


        // [PERGUNTA: ONDE ACONTECE A TROCA DO PLACEHOLDER?]
        const perfil = perfis[perfilSelecionado];

        if (perfil) {

            // Troca o texto acima do campo.
            labelEmail.textContent = perfil.label;

            // Troca o exemplo de e-mail dentro do campo.
            inputEmail.placeholder = perfil.placeholder;
        }
    });
});


// [PERGUNTA: ONDE O SISTEMA SALVA O E-MAIL E O TIPO DE USUÁRIO?]
// Executado quando o formulário é enviado.
formLogin.addEventListener('submit', (event) => {

    event.preventDefault();

    const email = inputEmail.value;

    // Salva o e-mail da sessão.
    sessionStorage.setItem('usuarioLogado', email);

    // Salva se o usuário selecionou médico, administrador ou paciente.
    sessionStorage.setItem('perfilUsuario', perfilSelecionado);

    // [PERGUNTA: PARA ONDE O USUÁRIO É ENCAMINHADO?]
    window.location.href = './dashboard.html';
});
