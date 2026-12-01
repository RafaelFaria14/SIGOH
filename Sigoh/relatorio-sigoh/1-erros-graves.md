# 1. Erros graves

Situação em 01/12/2026: **os 3 foram corrigidos e testados no navegador.**
O código de cada correção está em `2-o-que-foi-modificado.md`.

## Erro 1: pacientes salvos não apareciam na lista

- **Arquivo:** `js/pacientes.js`
- **O que acontecia:** o paciente era salvo e o total mudava, mas a lista ficava vazia. Não dava para ver, editar nem excluir.
- **Causa:** a função `escaparHTML` foi apagada, mas ainda era usada 17 vezes.
- **Mensagem no console:** `escaparHTML is not defined`
- **Por que o total mudava:** ele é atualizado antes de os cards serem montados. O erro acontecia na hora de montar o primeiro card.
- **Os dados foram perdidos?** Não. O localStorage continuou salvando, e os pacientes voltaram a aparecer.

## Erro 2: o login mandava a senha para a URL

- **Arquivo:** `js/login.js`
- **O que acontecia:** o dashboard abria e parecia normal, mas o endereço ficava assim: `dashboard.html?email=...&senha=...`. O usuário e o perfil não eram salvos.
- **Causa:** cinco variáveis eram usadas, mas não tinham sido criadas: `formLogin`, `seletor`, `labelEmail`, `inputEmail` e `perfilSelecionado`.
- **Mensagem no console:** `formLogin is not defined`
- **Por que a senha ia para a URL:** com o erro, o JavaScript não chegava ao `event.preventDefault()`. O navegador enviava o formulário pelo HTML, que usa `method="get"`. Esse método coloca os campos na URL.

**O que não é erro:** todos os perfis entram no mesmo dashboard. Isso faz parte da demonstração e foi mantido. A senha também não é conferida.

## Erro 3: o CSS do login não carregava

- **Arquivo:** `pages/login.html`
- **O que acontecia:** a animação do seletor de perfis não funcionava.
- **Causa:** o caminho usava a pasta `paginas`, mas ela se chama `paginas.css`.
- **Gravidade:** sozinho, só afeta o visual. Foi corrigido junto porque o `login.js` depende desse CSS para a animação.

## Como perceber esse tipo de erro

1. Abra a tela e aperte **F12**.
2. Entre na aba **Console**.
3. Procure as mensagens em vermelho. Elas mostram o arquivo e a linha.

`... is not defined` quer dizer que o código tentou usar uma variável ou função que não existe naquele lugar. Antes de apagar uma função, procure o nome dela no arquivo com **Ctrl+F**.
