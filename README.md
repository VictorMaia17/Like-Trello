# Like Trello - Darutask

## 1. Visão geral

O Like Trello 'Darutask' é uma aplicação web de gerenciamento de projetos baseada no método Kanban. O sistema permite que usuários organizem projetos, integrantes, tarefas e quadros em uma interface colaborativa.

### Objetivo da Sprint 6

- Corrigir bugs identificados durante os testes.
- Melhorar responsividade e usabilidade.
- Testar os principais fluxos da aplicação.
- Finalizar a documentação de instalação e execução.
- Preparar demonstração e apresentação.
- Registrar limitações e funcionalidades pendentes.

## 2. Funcionalidades implementadas

### Autenticação e usuários

- Cadastro de usuário com validação.
- Impedimento de nomes de usuário e e-mails duplicados.
- Login com credenciais.
- Sessão autenticada por token.
- Proteção das rotas privadas no frontend.
- Visualização e edição do perfil.
- Busca de usuário por e-mail para adicionar integrantes.

### Projetos

- Criação de projetos.
- Listagem dos projetos do usuário autenticado.
- Acesso a projetos próprios e compartilhados.
- Arquivamento e consulta de projetos arquivados.
- Edição de informações do projeto.
- Controle de proprietário, administrador e membro visualizador.
- Adição e remoção de integrantes.
- Proteção contra entrada duplicada em um projeto.
- Impedimento de remoção do proprietário.

### Dashboard

- Métricas dos projetos do usuário.
- Calendário de tarefas.
- Resumo de atividade semanal.
- Informações filtradas de acordo com os projetos acessíveis.

### Quadro Kanban

- Organização de tarefas por etapas.
- Criação, edição e consulta de tarefas.
- Atribuição de usuários às tarefas.
- Reordenação e movimentação por interação visual.
- Visualização dos detalhes da tarefa.
- Arquivamento de tarefas.

### Notificações

- Notificação persistida quando um usuário é adicionado a um projeto.
- Central de notificações com indicador de quantidade não lida.
- Consulta automática durante a utilização da aplicação.
- Redirecionamento automático para o projeto quando o usuário ainda não possui projetos ativos.
- Atualização do Dashboard após a identificação de uma nova vinculação.
- Marcação de notificação como aberta.

Uma notificação contém:

| Campo | Descrição |
|---|---|
| `recipientId` | Usuário que receberá a notificação |
| `actorName` | Nome de quem realizou a adição |
| `projectId` | Projeto relacionado |
| `projectName` | Nome do projeto |
| `type` | Tipo da notificação |
| `message` | Texto exibido ao usuário |
| `redirectPending` | Indica que o sistema deve abrir o projeto |
| `readAt` | Data em que foi aberta |

## 3. Arquitetura


- **Frontend:** React, Vite e Tailwind CSS.
- **Backend:** Java, Spring Boot e Spring JDBC.
- **Banco de dados:** PostgreSQL.

```text
like-trello/
├── Like-Trello/                         # Aplicação React
│   ├── src/
│   │   ├── components/
│   │   ├── formPages/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
└── if-projects-ads-2026.1-api/          # API Spring Boot
    ├── src/main/java/
    ├── src/main/resources/
    ├── src/test/java/
    └── build.gradle
```

A API expõe serviços REST em `http://localhost:8081/api/v1`. O frontend utiliza Axios para consumir esses serviços e envia o token da sessão no cabeçalho `Authorization`.

## 4. Requisitos

### Frontend

- Node.js 20 ou superior.
- npm.

### Backend

- JDK 25.
- Gradle Wrapper incluído no projeto.
- PostgreSQL.

## 5. Configuração do banco e ambiente

Crie um banco PostgreSQL e configure as variáveis da API em um arquivo `.env`, na raiz da pasta backend:

```properties
DATABASE_URL=jdbc:postgresql://localhost:5432/like_trello
DATABASE_USERNAME=seu_usuario
DATABASE_PASSWORD=sua_senha
```

O backend importará esse arquivo automaticamente e executará `schema.sql` na inicialização. O schema cria as tabelas necessárias sempre que os objetos ainda não existirem.

## 6. Instalação e execução

### Backend

No terminal, dentro da pasta `if-projects-ads-2026.1-api`:

```powershell
.\gradlew.bat bootRun
```

A API será iniciada em `http://localhost:8081`.

Documentação interativa da API, quando disponível no ambiente de execução:

```text
http://localhost:8081/swagger-ui.html
```

### Frontend

Em outro terminal, dentro da pasta `Like-Trello`:

```powershell
npm install
npm run dev
```

O endereço padrão exibido pelo Vite será semelhante a:

```text
http://localhost:5173
```

O frontend espera a API em `http://localhost:8081/api/v1`, conforme configurado em `src/services/api.js`.

## 7. Estratégia de testes

### Backend

Os testes automatizados estão em `src/test/java`. A suíte cobre, entre outros cenários:

- Inicialização da aplicação.
- Cadastro e atualização de usuários.
- Login e proteção da API.
- Projetos próprios e compartilhados.
- Dashboard e calendário por usuário.
- Tarefas e usuários atribuídos.
- Criação de notificações.
- Redirecionamento somente para usuários sem projetos ativos.
- Impedimento de duplicidade na entrada em projetos.
- Permissões para adicionar e remover integrantes.
- Proteção do proprietário do projeto.

Comando:

```powershell
.\gradlew.bat test
```

Resultado registrado nesta entrega:

| Métrica | Resultado |
|---|---:|
| Testes executados | 11 |
| Falhas | 0 |
| Erros | 0 |
| Testes ignorados | 0 |

### Frontend

Comandos disponíveis para validação:

```powershell
npm run lint
npm run build
npm run preview
```

Resultado da build registrada nesta entrega:

- Build de produção concluída com sucesso.
- Compilação de 794 módulos.
- Aviso não bloqueante sobre o tamanho de um chunk JavaScript, com recomendação futura de code splitting.

No estado atual da entrega, não há uma suíte automatizada de testes de componentes ou E2E implementada no frontend. Os principais fluxos devem ser validados manualmente.

## 8. Checklist de testes manuais

### Cadastro e login

- Cadastrar usuário com dados válidos.
- Tentar cadastrar e-mail já existente.
- Tentar cadastrar nome de usuário já existente.
- Entrar com senha incorreta.
- Entrar com usuário válido.
- Confirmar proteção de páginas privadas após logout.

### Perfil

- Alterar nome, e-mail e informações da imagem.
- Confirmar persistência após recarregar.

### Projetos

- Criar projeto.
- Alterar o projeto.
- Visualizar projetos próprios e compartilhados.
- Arquivar projeto.
- Confirmar que projeto arquivado não aparece como ativo.

### Integrantes

- Buscar usuário pelo e-mail.
- Adicionar usuário à função `MEMBER`.
- Adicionar usuário à função `VIEWER`.
- Tentar adicionar um integrante já existente.
- Tentar remover integrante sem permissão.
- Confirmar que o proprietário não pode ser removido.

### Tarefas

- Criar tarefa.
- Alterar nome, descrição e responsável.
- Movimentar tarefa entre etapas.
- Abrir os detalhes.
- Arquivar tarefa.
- Confirmar que responsáveis são exibidos corretamente.

### Notificações

- Adicionar novo integrante sem projetos ativos.
- Fazer login e confirmar redirecionamento automático.
- Confirmar o indicador de não lida.
- Abrir a central e a notificação.
- Confirmar que `readAt` é preenchido.
- Adicionar usuário que já possui projetos e confirmar que não ocorre redirecionamento automático.
- Confirmar que o remetente não recebe a própria notificação.

## 9. Responsividade e usabilidade

Na Sprint 6 devem ser observados os seguintes critérios:

- Leitura adequada das telas em computadores e celulares.
- Navegação sem elementos sobrepostos.
- Botões e campos com tamanho utilizável em dispositivos móveis.
- Feedback visual após ações de cadastro, edição, exclusão e arquivamento.
- Mensagens claras para erros de validação, permissões e recursos inexistentes.
- Estados de carregamento, sucesso e erro.
- Fechamento correto de modais e menus.

## 10. Critérios de aceite da Sprint 6

A entrega pode ser considerada concluída quando:

- O frontend e o backend iniciam a partir das instruções deste documento.
- Todos os fluxos críticos passam no teste manual.
- Os 11 testes automatizados do backend passam.
- Não há erros bloqueantes no console ou na inicialização da API.
- Um usuário pode se cadastrar, entrar, criar ou acessar um projeto e gerenciar tarefas.
- Integrantes recebem notificações e conseguem abrir o projeto vinculado.
- Permissões são respeitadas.
- A documentação é suficiente para instalação e apresentação.

## 11. Roteiro sugerido para demonstração

1. Apresentar o cadastro e login.
2. Exibir o Dashboard e os projetos existentes.
3. Criar um novo projeto.
4. Configurar integrantes e abrir o modal de membros.
5. Buscar um usuário pelo e-mail.
6. Adicionar o usuário ao projeto.
7. Entrar com o novo usuário e demonstrar a notificação.
8. Abrir o projeto pelo redirecionamento.
9. Criar uma tarefa.
10. Movimentar a tarefa no quadro Kanban.
11. Atribuir responsável e abrir os detalhes.
12. Arquivar ou remover uma tarefa.
13. Encerrar a demonstração mostrando as permissões e o tratamento de erros.

## 12. Limitações conhecidas

- Não há notificações por push nativo ou WebSocket; o frontend atualiza por consultas periódicas e quando a página volta a ficar visível.
- A central consulta até 50 notificações mais recentes.
- Não existe ainda suíte automatizada de testes E2E ou testes unitários no frontend.
- A distribuição de produção não inclui configuração automática para servidores diferentes de localhost.
- O tamanho do bundle JavaScript gera um aviso na build e pode exigir code splitting futuro.
- Não foram implementadas integrações externas, como envio de e-mail.
- Funcionalidades ainda não documentadas ou aprovadas devem ser tratadas como pendentes até serem validadas manualmente.


## 13. Pendências para futuras sprints

- Implementar CRUD de colunas customizadas no card de projeto. 
- Implementar renovação de sessão via refresh token.
- Validar e-mail do usuário para habilitar o fluxo de “Esqueci minha senha”.
- Implementar testes automatizados no frontend.
- Implementar testes E2E dos fluxos principais.
- Adicionar atualização de notificações em tempo real.
- Implementar paginação ou carga sob demanda das notificações.
- Adicionar code splitting e revisão do tamanho dos bundles.
- Configurar ambientes de homologação e produção.
- Criar pipeline de CI/CD.
- Automatizar a implantação do backend e frontend.
- Expandir os testes de segurança e autorização.
- Melhorar cobertura de acessibilidade.

## 14. Registro da entrega

| Item | Status |
|---|---|
| Aplicação frontend compilada | Concluído |
| API backend compilada/testada | Concluído |
| Testes automatizados do backend | 11 aprovados |
| Fluxos principais documentados | Concluído |
| Procedimento de instalação | Concluído |
| Roteiro de demonstração | Concluído |
| Limitações conhecidas | Registradas |
| Testes E2E do frontend | Pendente |
