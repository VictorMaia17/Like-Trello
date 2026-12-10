Documento de Requisitos

## Like Trello - Darutask

**Versão:** 1.0  
**Data:** 10/12/2026  
**Natureza:** Documento básico de requisitos do sistema



## 1. Visão geral

O Darutask é uma aplicação web para gerenciamento colaborativo de projetos baseada no método Kanban. O sistema permite que usuários organizem projetos, integrantes, quadros, grupos de tarefas, tarefas e subtarefas em uma interface compartilhada.

## 2. Objetivo do sistema

Disponibilizar uma ferramenta de planejamento e acompanhamento que permita:

- controlar o progresso de projetos e tarefas;
- organizar tarefas em etapas visuais;
- atribuir responsáveis;
- acompanhar atividade e prazos;
- restringir ações de acordo com a participação do usuário no projeto;
- informar usuários sobre vinculações a projetos.

## 3. Público-alvo e atores

| Ator | Descrição |
|---|---|
| Usuário não autenticado | Pode acessar as telas de cadastro e login. |
| Usuário autenticado | Pode manter seu perfil, visualizar o Dashboard e acessar projetos permitidos. |
| Proprietário do projeto | Criou o projeto e possui controle administrativo completo sobre ele e seus integrantes. |
| Administrador do projeto | Pode gerenciar o projeto e seus integrantes conforme as permissões concedidas pelo sistema. |
| Membro do projeto | Pode visualizar e participar do trabalho no projeto, conforme permitido pelo sistema. |
| Visualizador do projeto | Possui acesso de consulta ao projeto e não deve alterar recursos protegidos. |

## 4. Escopo

### 4.1 Incluído

- cadastro, autenticação e perfil de usuários;
- criação, edição, arquivamento e restauração de projetos;
- integrantes e papéis de acesso;
- quadros e grupos de tarefas;
- criação, edição, movimentação, atribuição e arquivamento de tarefas;
- subtarefas em formato de checklist;
- Dashboard com indicadores, calendário e atividade semanal;
- notificações de vinculação a projetos;
- controle de sessão e proteção de páginas privadas;
- persistência dos dados em banco PostgreSQL.

### 4.2 Fora do escopo desta versão

- envio de notificações por e-mail ou push;
- atualização de notificações por WebSocket;
- validação de e-mail e recuperação de senha;
- refresh token;
- integração com serviços externos;
- testes E2E automatizados no frontend;
- implantação automática em produção.

## 5. Requisitos funcionais

### RF01 - Cadastro de usuário

O sistema deverá permitir o cadastro de um usuário com nome de usuário, e-mail e senha.

O sistema deverá impedir nomes de usuário e e-mails duplicados e deverá validar os campos obrigatórios.

### RF02 - Login e logout

O sistema deverá autenticar o usuário pelas credenciais cadastradas e criar uma sessão por token.

O sistema deverá permitir o logout e impedir o acesso a páginas privadas quando não houver sessão válida.

### RF03 - Perfil do usuário

O usuário autenticado deverá visualizar e editar nome, e-mail e imagem de perfil.

As alterações deverão ser persistidas no servidor e deverão permanecer após o recarregamento da página.

### RF04 - Gerenciamento de projetos

O usuário autenticado poderá criar projetos informando nome.

O proprietário poderá editar o nome do projeto.

O sistema deverá listar os projetos ativos próprios e compartilhados, além dos projetos arquivados permitidos ao usuário.

### RF05 - Arquivamento e restauração de projetos

O usuário autorizado poderá arquivar um projeto ativo.

Um projeto arquivado não deverá aparecer na listagem de projetos ativos.

O usuário autorizado poderá restaurar um projeto arquivado.

### RF06 - Integrantes e papéis

O sistema deverá permitir associar usuários a um projeto por meio da busca de e-mail.

Os papéis disponíveis serão:

- **OWNER:** proprietário do projeto;
- **ADMIN:** administrador;
- **MEMBER:** membro;
- **VIEWER:** visualizador.

O sistema não deverá permitir a duplicidade de um mesmo usuário em um projeto.

O proprietário não poderá ser removido do projeto.

### RF07 - Controle de permissão

O usuário somente poderá alterar recursos protegidos quando possuir permissão no projeto.

O proprietário deverá possuir todas as permissões administrativas do projeto.

O visualizador não poderá realizar operações de alteração ou exclusão.

Tentativas não autorizadas deverão ser rejeitadas pela API e apresentadas ao usuário por meio de mensagem clara.

### RF08 - Dashboard

O Dashboard deverá exibir aos usuários autenticados:

- projetos acessíveis;
- quantidade de tarefas em andamento;
- quantidade de tarefas concluídas;
- atividade semanal;
- tarefas organizadas por data no calendário.

Os dados deverão considerar apenas projetos e tarefas permitidos ao usuário.

### RF09 - Quadros Kanban

O sistema deverá associar um quadro ao projeto e permitir a visualização das tarefas em grupos visuais de etapas.

Ao criar um projeto, o sistema deverá disponibilizar um quadro principal com etapas padrão para representar o fluxo de trabalho.

### RF10 - Grupos de tarefas

O sistema deverá permitir consultar, criar, renomear, arquivar, restaurar, excluir e ordenar grupos de tarefas associados a um quadro.

Os grupos deverão manter uma posição definida dentro do quadro.

### RF11 - Criação e edição de tarefas

O usuário autorizado poderá criar uma tarefa contendo, quando aplicável:

- título;
- descrição;
- grupo de tarefas;
- prioridade;
- etiqueta;
- data de vencimento;
- um ou mais responsáveis.

O título da tarefa será obrigatório.

O usuário autorizado poderá editar os dados da tarefa.

### RF12 - Prioridade das tarefas

A prioridade da tarefa poderá ser:

- alta;
- média;
- baixa.

### RF13 - Responsáveis pelas tarefas

O sistema deverá permitir atribuir usuários cadastrados a uma tarefa por meio do e-mail.

O sistema deverá rejeitar usuários não cadastrados e responsáveis duplicados.

Uma tarefa poderá possuir vários responsáveis.

### RF14 - Movimentação e ordenação

O usuário autorizado poderá mover uma tarefa entre grupos do quadro por arrastar e soltar ou por outra ação equivalente.

O sistema deverá preservar a posição da tarefa no grupo de destino.

### RF15 - Arquivamento de tarefas

O usuário autorizado poderá arquivar uma tarefa ativa.

O sistema deverá permitir consultar e restaurar tarefas arquivadas conforme as permissões vigentes.

### RF16 - Subtarefas

O usuário autorizado poderá adicionar subtarefas a uma tarefa.

Cada subtarefa deverá possuir descrição, posição e estado de conclusão.

O usuário autorizado poderá marcar ou desmarcar uma subtarefa e excluir a subtarefa.

Os detalhes da tarefa deverão informar a quantidade de subtarefas concluídas.

### RF17 - Notificações

Quando um usuário for adicionado a um projeto, o sistema deverá criar uma notificação para esse usuário.

A notificação deverá informar o usuário que realizou a ação, o projeto e a mensagem correspondente.

O usuário deverá visualizar uma central de notificações com indicador de itens não lidas.

O sistema deverá permitir marcar uma notificação como aberta.

Se o usuário adicionar ainda não tiver projetos ativos, o sistema poderá encaminhá-lo diretamente ao projeto vinculado quando o usuário utilizar o sistema.

### RF18 - Disponibilidade de dados

Os dados cadastrados deverão ser persistidos no PostgreSQL.

O sistema deverá utilizar identificadores únicos para usuários, projetos, quadros, grupos, tarefas e notificações.

## 6. Requisitos não funcionais

| ID | Requisito |
|---|---|
| RNF01 - Usabilidade | As interfaces deverão ser responsivas e utilizáveis em computadores e celulares. |
| RNF02 - Feedback visual | Operações de sucesso, carregamento, validação e erro deverão apresentar feedback claro ao usuário. |
| RNF03 - Acessibilidade básica | Controles interativos deverão possuir rótulos, estados visuais claros e navegação por teclado quando aplicável. |
| RNF04 - Segurança | Senhas não poderão ser armazenadas em texto aberto. Sessões privadas deverão ser validadas pela API. |
| RNF05 - Autorização | Cada operação protegida deverá validar o usuário autenticado e sua permissão no projeto. |
| RNF06 - Integridade | Dados duplicados ou relações inválidas deverão ser rejeitados pelas regras da API ou pelo banco. |
| RNF07 - Desempenho | Operações usuais de cadastro, consulta e movimentação deverão ser respondidas em tempo adequado ao uso interativo. |
| RNF08 - Compatibilidade | O frontend deverá funcionar em navegadores modernos. |
| RNF09 - Arquitetura | O frontend deverá consumir uma API REST e o backend deverá persistir dados em PostgreSQL. |
| RNF10 - Manutenibilidade | O código deverá manter separação entre interface, serviços, regras de negócio e acesso a dados. |
| RNF11 - Testabilidade | Fluxos críticos deverão ser cobertos por testes automatizados ou por roteiros de teste manual documentados. |

## 7. Regras de negócio

1. E-mail e nome de usuário de cada conta deverão ser únicos.
2. Um usuário não poderá entrar duas vezes no mesmo projeto.
3. O proprietário não poderá ser removido do projeto.
4. Projetos arquivados não deverão ser listados como ativos.
5. Tarefas, subtarefas e grupos deverão pertencer ao projeto ou quadro correspondente.
6. Uma tarefa poderá ser atribuída a vários usuários cadastrados.
7. A exclusão ou arquivamento de um projeto deverá respeitar os registros relacionados e as regras de proteção configuradas.
8. O remetente não deverá receber como nova vinculação a própria ação realizada sobre um projeto.
9. Usuários existentes em mais de um projeto não devem receber redirecionamento automático para o projeto recém-vinculado.
10. Visualizadores não poderão executar alterações protegidas.

## 8. Dados principais

| Entidade | Dados principais |
|---|---|
| Usuário | identificador, nome de usuário, e-mail, senha criptografada, imagem de perfil, status e data de criação |
| Projeto | identificador, nome, proprietário, data de criação e data de arquivamento |
| Integrante | projeto, usuário e papel |
| Quadro | identificador, projeto, nome, cor e estado de arquivamento |
| Grupo de tarefa | identificador, quadro, nome, posição e estado de arquivamento |
| Tarefa | identificador, projeto, grupo, criador, responsáveis, título, descrição, etiqueta, prioridade, vencimento, posição e estado de arquivamento |
| Subtarefa | identificador, tarefa, descrição, posição e estado de conclusão |
| Sessão | identificador, usuário, token protegido, criação, expiração e revogação |
| Notificação | identificador, destinatário, autor, projeto, mensagem, tipo e estados de leitura/redirecionamento |

## 9. Critérios gerais de aceite

O sistema poderá ser considerado funcional nesta versão quando:

1. um usuário conseguir cadastrar uma conta e autenticar-se;
2. uma página privada não puder ser acessada sem sessão válida;
3. o usuário conseguir criar, consultar, editar e arquivar projetos permitidos;
4. integrantes puderem ser adicionados, associados a papéis e removidos conforme a autorização;
5. o proprietário não puder ser removido;
6. o usuário conseguir criar, editar, mover e arquivar tarefas;
7. responsáveis e subtarefas puderem ser gerenciados;
8. o Dashboard apresentar métricas e atividades compatíveis com os dados acessíveis;
9. a central de notificações identificar vinculações não lidas;
10. operações inválidas ou não autorizadas resultarem em mensagens claras;
11. o frontend e a API puderem ser iniciados conforme a documentação do projeto;
12. os testes automatizados existentes do backend forem aprovados.

## 10. Premissas e restrições

- O PostgreSQL é o banco de dados previsto.
- O backend utiliza Java com Spring Boot.
- O frontend utiliza React com Vite.
- A comunicação entre frontend e backend utiliza HTTP e API REST.
- As chamadas protegidas utilizam o token da sessão no cabeçalho de autorização.
- A configuração de banco de dados é fornecida por ambiente ou arquivo `.env`.
- O ambiente previsto para execução local utiliza a API em `localhost:8081` e o frontend em `localhost:5173`.
- Requisitos não registrados neste documento deverão ser confirmados antes da implementação.
