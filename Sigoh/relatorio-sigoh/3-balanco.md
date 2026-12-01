# 3. Balanço final: mock ou localStorage

**Entrega:** quinta-feira, 03/12/2026
**Situação:** as 4 integrações planejadas estão prontas e foram testadas.
**Regra usada:** fica no localStorage o que o usuário **cadastra ou altera**. Continua mock o que só **ilustra** a tela ou depende de algo que o sistema não tem.

## Como ficou cada tela

| Tela | Integrado | Mock |
|---|---|---|
| Página inicial | Nada | Números |
| Login | Guarda o e-mail e o perfil na sessão | Autenticação e números |
| Dashboard | Pacientes, consultas de hoje e consultas recentes | Cirurgias e Recuperação Articular |
| Pacientes | Tudo | Nada |
| Médicos | Tudo | Nada |
| Consultas | Pacientes, médicos e consultas | Exemplos, horários e salas |
| Acesso médico (consultas) | Consultas, edição e atendimento | Identificação pelo CRM: todas as consultas aparecem |
| Exames | Consulta, paciente, médico, exame físico, resultado e status | Catálogo, foto, Ana Paula e quadros laterais |
| Portal | Perfil, consultas e exames do paciente escolhido | João da Silva |

## Quem usa cada tela

O topo de cada tela mostra o perfil. Esta tabela explica o que cada um faz:

| Perfil | Tela | O que faz |
|---|---|---|
| **Administrador** | Pacientes | Cadastra e gerencia os pacientes |
| **Administrador** | Médicos | Cadastra e gerencia os médicos |
| **Paciente / Médico** | Dashboard | Acompanham as informações gerais |
| **Paciente** | Consultas (primeira página) | Solicita e acompanha consultas |
| **Médico** | Consultas > Acesso médico | Gerencia e atende as consultas |
| **Paciente** | Exames (primeira página) | Acompanha os exames e vê os resultados |
| **Médico** | Exames > Acesso médico | Solicita exames e registra os resultados |
| **Paciente** | Portal do Paciente | Vê seus dados, consultas e exames |

O topo **identifica** o perfil, mas não bloqueia o acesso. Na demonstração, todas as telas ficam abertas para qualquer perfil.

## Como os dados se ligam

```text
Paciente (pacienteId) --+
                        +--> Consulta (codigo) --> Exame
Médico (medicoId) ------+

Pacientes e consultas -------------> Dashboard
Pacientes, consultas e exames -----> Portal
```

O **ID** liga os dados. O nome também fica salvo, para continuar aparecendo se o cadastro for excluído. Os médicos de exemplo não têm `medicoId`, então usam o nome salvo na consulta.

| Chave no localStorage | O que guarda |
|---|---|
| `sigoh_pacientes` | Pacientes |
| `sigoh_medicos` | Médicos |
| `sigoh_consultas_paciente` | Consultas e atendimentos |
| `sigoh_solicitacoes_exames` | Exames, com resultado e status |
| `sigoh_exames_fisicos` | Exames físicos salvos separadamente |
| `sigoh_portal_paciente_atual` | Paciente escolhido no Portal |
| `sigoh_portal_paciente` | Perfil do João da Silva (demonstração) |
| `sigo_theme` | Modo claro ou escuro |

## Por que o resto continua mock

| O quê | Motivo |
|---|---|
| Login e perfis | Uma autenticação real precisaria de servidor. O dashboard é o mesmo para todos os perfis na demonstração. |
| Números da página inicial e do login | São só uma vitrine do sistema. |
| Cirurgias e Recuperação Articular | Não existe cadastro para esses números. A tela avisa que são ilustrativos. |
| Histórico, diagnóstico e alergias em Exames | Precisariam de um prontuário completo. A tela avisa que são ilustrativos. |
| Catálogo e fotos de exames | O catálogo é fixo, e as fotos vêm da pasta `Assets`. |
| Horários e salas | Uma agenda real precisaria das regras de cada médico. |
| Ana Paula, João e consultas de exemplo | Permitem apresentar o sistema sem cadastrar tudo antes. |

## Roteiro para a apresentação

1. **[Paciente / Médico]** Entre pelo login e mostre o **Dashboard**.
2. **[Administrador]** Cadastre um **paciente**.
3. **[Administrador]** Cadastre um **médico** com uma especialidade nova, como Cardiologia.
4. **[Paciente]** Em **Consultas**, marque uma consulta para **hoje** com os dois.
5. **[Paciente / Médico]** Volte ao **Dashboard** e mostre que os números mudaram.
6. **[Médico]** Em **Consultas > Acesso médico**, clique em **Atender**.
7. **[Médico]** Em **Exames > Acesso médico**, escolha a consulta e solicite um **Raio-X**.
8. **[Médico]** Clique em **Editar**, escreva o resultado e salve. Depois, mude o status para **Concluído**.
9. **[Paciente]** Volte para **Exames**, clique em **Ver exame** e abra a foto.
10. **[Paciente]** No **Portal**, escolha o paciente e mostre as consultas e os exames dele.

**Dicas:**
- Ensaie no mesmo navegador e no mesmo endereço da apresentação. Use só dados fictícios.
- Em um navegador vazio, abra **Consultas** uma vez para carregar os exemplos. Sem isso, o Dashboard começa com zero consultas.

## Limites para você conhecer

- **Dados antigos:** exames sem `pacienteId` continuam em Exames, mas não aparecem no Portal de um paciente cadastrado. Consultas sem esse ID também não aparecem no Portal.
- **Consultas e Exames** mostram os dados de todos os pacientes. Só o Portal filtra por paciente.
- **Exame em consulta demonstrativa:** aparece em Exames, mas não no Portal de um paciente cadastrado.
- **Conflito de horário:** quando uma consulta é editada, o sistema não verifica se o horário já está ocupado.
- **Busca em Exames:** o campo "Buscar paciente" ainda não funciona.
- **ID do paciente:** se o site for aberto por `http://` com o IP da rede, o paciente pode ficar sem ID. Use `localhost` ou `https`.
- **Fotos:** são de tórax e cabeça, não de ortopedia. Hoje só a do raio-X aparece. Antes de usar `imagem_tomografia.jpg`, confira a foto: ela parece ser uma ressonância.
- **Cópia antiga do site:** fica fora da pasta `Sigoh`. Se for publicar, confira qual das duas vai para o ar.

## Até quinta

| Dia | O que fazer |
|---|---|
| **Terça e quarta** | Ler o código, testar cada etapa e fazer os commits (veja `2-o-que-foi-modificado.md`) |
| **Quinta** | Ensaiar o roteiro e fazer só pequenos ajustes. **Nenhuma função nova** |

## Se perguntarem na apresentação

**Por que usou localStorage?**
Porque o projeto é demonstrativo e não tem servidor nem banco de dados. O localStorage guarda os dados no navegador e permite usá-los em telas diferentes.

**Como uma tela conhece os dados da outra?**
As telas usam as mesmas chaves do localStorage. Os IDs ligam o paciente e o médico à consulta. O exame guarda esses IDs e o código da consulta.

**Por que usar ID e não o nome?**
Porque o nome pode mudar ou se repetir. O ID identifica o cadastro certo.

**Quais são os limites?**
Os dados ficam só naquele navegador e naquele endereço. Eles não são compartilhados com outros computadores e não são seguros para informações reais. Por isso, os dados usados são fictícios.

**Por que qualquer perfil consegue abrir todas as telas?**
Porque é uma demonstração. O topo mostra quem usaria cada tela. Em um sistema real, o servidor verificaria o login e liberaria só as telas permitidas para cada perfil.

**Por que ainda existem dados mock?**
Para mostrar partes que precisariam de outros cadastros ou de um servidor, e para facilitar a demonstração.
