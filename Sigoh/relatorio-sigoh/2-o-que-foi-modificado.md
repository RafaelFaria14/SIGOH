# 2. O que foi modificado

## Perfis no topo (01/12/2026)

### Enfermeiro virou Administrador
- **`login.html`:** botão, ícone e `data-perfil="administrador"`.
- **`login.js`:** perfil, exemplo de e-mail (`administrador@hospital.com.br`) e 2 comentários.
- **`login.css`:** 1 comentário.

O nome em `data-perfil` precisa ser **igual** ao que está no objeto `perfis` do `login.js`. É assim que o JavaScript encontra os textos de cada perfil.

### Perfil no topo de cada tela
O rodapé foi retirado. O perfil agora aparece no topo, direto no HTML:

| Arquivo | O que aparece |
|---|---|
| `dashboard.html` | Paciente / Médico - Acompanhamento geral |
| `pacientes.html` | Administrador - Cadastro de pacientes |
| `medicos.html` | Administrador - Cadastro de médicos |
| `consultas.html` | Paciente - Solicitação de consultas |
| `consultas-medico.html` | Médico - Atendimento de consultas |
| `exames.html` | Paciente - Acompanhamento de exames |
| `examesMedico.html` e `examesMedico.js` | Nome do médico - Médico, especialidade e CRM |
| `portal-paciente.html` | Nome do paciente - Paciente (já era assim) |

- As telas de Pacientes, Médicos, Exames e Acesso médico (consultas) usam as classes `topbar__profile`, que já existiam em Consultas.
- **`dashboard-layout.css`:** só ajusta a posição do perfil nessas quatro telas.
- **`sidebar.js`:** não tem mais o rodapé e voltou a ficar igual ao do último commit.

**Importante:** o perfil no topo só **identifica** quem usa a tela. Ele não bloqueia o acesso.

**Testado:** as 8 telas no modo escuro, em 3 larguras (computador, tela média e celular).

## Integração das telas (01/12/2026)

### Arquivos novos

| Arquivo | Para que serve |
|---|---|
| `js/dados-sigoh.js` | Reúne as funções que leem os dados salvos. Consultas, Dashboard, Exames e Portal usam esse arquivo. |
| `js/dashboard.js` | Preenche o Dashboard. Só lê os dados, não altera nada. |

O `dados-sigoh.js` precisa ser carregado **antes** do JavaScript da tela, porque a tela usa as funções dele.

### 1. Médicos em Consultas: `consulta.js` e `consultas.html`
- **`buscarMedicos()`** junta os médicos de exemplo com os médicos **ativos** do cadastro. O CRM e a UF são unidos: `99999` + `GO` = `99999-GO`.
- Se o CRM de um médico de exemplo já estiver no cadastro, o exemplo não aparece. Vale o que está no cadastro.
- **`preencherEspecialidades()`** adiciona especialidades do cadastro que não estavam na lista, como Cardiologia.
- A consulta também guarda o `medicoId`. Nos médicos de exemplo, ele fica vazio (`null`).
- O nome do médico e a especialidade são protegidos antes de aparecer na tela.
- O CRM `23456-GO` agora é só da **Dra. liz macedo** nos exemplos. Consultas já salvas no navegador não mudam.

### 2. Dashboard: `dashboard.html` e `sigoh_layout.css`
- **Dados reais:** pacientes cadastrados, consultas de hoje (sem as canceladas) e as 5 últimas consultas cadastradas.
- **Mock:** Cirurgias e Recuperação Articular, com o aviso "Dados ilustrativos".
- "Médico Ortopedista" virou **"Médico"**, porque agora aparecem outras especialidades. "Horário" virou **"Data e horário"**.
- O CSS ganhou uma cor para consultas canceladas.

### 3. Exames ligados às consultas
Arquivos: `examesMedico.html`, `examesMedico.js`, `examesMedico.css`, `exames.html` e `exames.js`.

- Novo campo **Consulta atendida**, com as consultas que não foram canceladas. A Ana Paula continua como demonstração.
- **`mostrarAtendimento()`** muda o paciente, o médico, a idade e o status de acordo com a consulta. O convênio aparece como "Não informado", porque não existe no cadastro.
- **Ao trocar de consulta, o formulário é limpo.** Assim, os dados de um paciente não vão para outro.
- O exame guarda o código da consulta, o `pacienteId` e o `medicoId`.
- Durante a edição, não dá para trocar a consulta. Se ela foi excluída, o exame continua abrindo.
- O paciente vê o nome dele em **Ver exame**. O médico também vê a consulta e o médico responsável.
- A data agora usa o horário local. Antes, depois das 21h, o exame ficava com a data do dia seguinte.
- Histórico, diagnóstico e alergias têm o aviso "Dados ilustrativos".

### 4. Portal: `portal-paciente.html`, `portal-paciente.js` e `portal-paciente.css`
- Nova lista para escolher o João da Silva (demonstração) ou um paciente **ativo** do cadastro.
- Com um paciente cadastrado, aparecem o perfil, a próxima consulta, os exames e o histórico dele.
- Se o perfil de um paciente cadastrado for editado no Portal, o cadastro também muda. CPF, usuário e senha continuam iguais.
- Com o João, os dados continuam mock.
- A escolha fica salva em `sigoh_portal_paciente_atual`.

### 5. Login: `login.html`
- "Ambiente Protegido e Criptografado" virou **"Ambiente demonstrativo"**.
- O dashboard continua sendo o mesmo para todos os perfis.

### O que foi testado

| Teste | Resultado |
|---|---|
| Cadastrar pacientes e médicos e marcar consultas com eles | OK |
| Médico inativo não aparece e médico de exemplo não se repete | OK |
| Atender a consulta e ver o status no Dashboard | OK |
| Solicitar, editar e concluir um exame da consulta escolhida | OK |
| Trocar de consulta limpa o formulário | OK |
| O paciente vê o resultado e o campo da foto do exame dele | OK |
| O Portal mostra só os dados do paciente escolhido | OK |
| Mudar o nome no Portal também muda no Dashboard | OK |
| Exame antigo e exame com consulta excluída continuam abrindo | OK |
| Paciente sem dados, inativo ou excluído não quebra as telas testadas | OK |
| Textos com código HTML aparecem só como texto | OK |
| Dashboard, Exames (médico) e Portal no modo escuro | OK |

Os dados usados nos testes foram apagados.

## Correções dos erros graves (01/12/2026)

São 28 linhas novas ou alteradas em 3 arquivos. Seus comentários não foram alterados.

### `js/pacientes.js`: 18 linhas novas

A função voltou para o lugar onde estava, entre `gerarId` e `formatarCPF`:

```js
// Troca caracteres especiais para que os textos digitados
// apareçam como texto, e não como código HTML.
function escaparHTML(valor) {

    return String(valor ?? "").replace(/[&<>"']/g, caractere => {

        const entidades = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entidades[caractere];
    });
}
```

**Para que serve:** os cards são montados com `innerHTML`. Se alguém digitar `<b>Maria</b>` no nome, a função faz isso aparecer como texto, e não como código.

### `js/login.js`: 9 linhas novas

Foram adicionadas logo depois de `botoesPerfil`:

```js
// Localiza os outros elementos usados nesta tela.
const formLogin = document.querySelector('.auth-form');
const seletor = document.querySelector('.profile-selector');
const labelEmail = document.getElementById('label-email');
const inputEmail = document.getElementById('email');

// Perfil que já começa selecionado na tela.
let perfilSelecionado = 'medico';
```

**Por que `const` e `let`?** Os elementos não são trocados, então usam `const`. O perfil muda a cada clique, então usa `let`.

### `pages/login.html`: 1 linha alterada

```html
<!-- Antes -->
<link rel="stylesheet" href="../css/paginas/login.css">

<!-- Depois -->
<link rel="stylesheet" href="../css/paginas.css/login.css">
```

### O que foi testado

| Teste | Resultado |
|---|---|
| Um paciente que já estava salvo aparece na lista | OK |
| Cadastrar, ver detalhes, editar e excluir um paciente | OK |
| Nome com código HTML aparece como texto | OK |
| O paciente cadastrado aparece em Consultas | OK |
| Os três perfis mudam o destaque e os textos do e-mail | OK |
| O marcador do perfil se move nos modos claro e escuro | OK |
| O login abre o dashboard sem nada na URL | OK |
| O usuário e o perfil são salvos no `sessionStorage` | OK |

Os dados usados nos testes foram apagados.

## Alterações anteriores

### Consultas
- **`consultas.html` e `consulta.js`:** novo campo para escolher um paciente cadastrado. A consulta guarda o `pacienteId`.
- **`consultas-medico.js`:** mostra o nome atual do paciente. Na edição, o nome de um paciente cadastrado fica só para leitura.
- **`consultas-medico.html`:** os status ficaram iguais aos usados nas consultas.
- **`sidebar.js`:** o botão **Sair** abre `Assets/index.html`.

### Exames
- **`exames-detalhes.js` e `exames-detalhes.css` (novos):** mostram exame físico, resultado e foto para o paciente e o médico.
- **`exames.html` e `exames.js`:** botão **Ver exame**, com os detalhes completos.
- **`examesMedico.html`, `examesMedico.js` e `examesMedico.css`:** ver, editar, excluir e mudar status, além dos campos **Dor** e **Resultado do exame**.

## Como fazer os commits

Nenhum commit foi feito por mim. Os passos abaixo separam as mudanças **por assunto**. A ordem importa: o `dados-sigoh.js` entra no commit 2 e é usado nos commits 3, 4 e 5.

Antes de cada commit, **teste a etapa e leia o código**, para conseguir explicar o que mudou. Use o terminal, dentro da pasta `Sigoh`. **Não use `git add .`**, porque ele junta tudo em um commit só. Confira os arquivos com `git status` antes de cada `git commit`.

### Commit 1: exames, correções e perfil Administrador
Os arquivos de Exames já estão preparados na versão **de antes da integração**. Por isso, **não adicione esses arquivos de novo aqui**. O primeiro comando tira o zip do commit, sem apagar o arquivo. O segundo troca o `login.js` com erro pela versão corrigida.

```powershell
git restore --staged ../Sigoh.zip
```

```powershell
git add js/login.js js/pacientes.js pages/login.html css/paginas.css/login.css
```

```powershell
git commit -m "Adiciona detalhes aos exames, corrige erros e inclui perfil administrador"
```

### Commit 2: médicos em Consultas

```powershell
git add js/dados-sigoh.js js/consulta.js pages/consultas.html
```

```powershell
git commit -m "Conecta medicos cadastrados as consultas"
```

### Commit 3: Dashboard

```powershell
git add js/dashboard.js pages/dashboard.html css/sigoh_layout.css
```

```powershell
git commit -m "Exibe dados de pacientes e consultas no dashboard"
```

### Commit 4: Exames

```powershell
git add js/examesMedico.js js/exames.js pages/examesMedico.html pages/exames.html css/paginas.css/examesMedico.css
```

```powershell
git commit -m "Relaciona exames as consultas"
```

### Commit 5: Portal

```powershell
git add js/portal-paciente.js pages/portal-paciente.html css/paginas.css/portal-paciente.css
```

```powershell
git commit -m "Conecta o portal ao cadastro de pacientes"
```

### Commit 6: perfis no topo
Os perfis das outras telas já entram nos commits 2, 3 e 4, junto com os arquivos delas.

```powershell
git add pages/pacientes.html pages/medicos.html pages/consultas-medico.html css/paginas.css/dashboard-layout.css
```

```powershell
git commit -m "Identifica o perfil responsavel por cada tela"
```

A pasta `relatorio-sigoh` não faz parte do site e só entra no commit se você adicionar. Confira também se a disciplina pede para informar o uso de IA.
