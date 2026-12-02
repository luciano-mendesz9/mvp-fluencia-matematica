# Frontend da coordenação — dados da escola

## Rotas e escopo

O layout em `src/app/(auth)/coordenacao/` expõe `/coordenacao`, `/coordenacao/usuarios`, `/coordenacao/turmas` e `/coordenacao/turmas/[id]`. O segmento `(auth)` organiza os arquivos e não aparece na URL. A área exige login válido com papel `COORDINATOR`; o botão “Sair” revoga a sessão. Usuários, turmas, vínculos de professores e matrículas agora são lidos e gravados no banco da escola autenticada.

O visual usa sidebar no desktop e navegação inferior em telas pequenas. A área da coordenação tem cores e tipografia mais sóbrias que a área do aluno. Os diálogos nativos são usados para criar, editar e confirmar exclusão, e o componente Sonner exibe mensagens de resultado. Erros de validação aparecem também dentro do formulário.

## Dados e comportamento

- `src/lib/coordination-demo.ts` mantém o contrato de dados usado pelos componentes, mas carrega a escola, os usuários e as turmas por `/api/coordination`. Não utiliza mais `localStorage`.
- O dashboard mostra o nome do coordenador autenticado e da escola retornados pelo servidor. Resume alunos, professores e coordenadores ativos da escola e turmas ativas do ano letivo exibido (ano atual, se houver turmas ativas; caso contrário, o ano ativo mais recente). A distribuição considera alunos ativos em turmas ativas desse ano; os pontos de atenção contam alunos sem turma ativa nesse ano e turmas sem professor ativo. São indicadores de cadastros, não de atividades.
- `/coordenacao/usuarios` lista todos os usuários da escola. As abas **Todos, Professores, Coordenação e Alunos** não limitam os alunos à turma. Há busca por nome, email, código ou turma, filtros de situação e turma, paginação e ação de redefinir senha.
- `/coordenacao/turmas` lista turmas com busca, filtros de ano e situação, paginação e acesso ao detalhe por UUID. No formulário da turma podem ser associados vários professores. O professor pode aparecer em várias turmas.
- `/coordenacao/turmas/[id]` mostra a equipe docente e a lista paginada de alunos daquela turma, com busca, filtro e ações de criar, editar e excluir alunos.
- Ao criar aluno, a interface propõe código no padrão `ITA<ano>.0001`–`ITA<ano>.9999`; o servidor valida formato e unicidade antes de salvar. A senha inicial é `12345678` em hash bcrypt, com troca obrigatória no primeiro acesso.
- A remoção é lógica (`deletedAt`) para preservar histórico. Ao remover turma, alunos vinculados ficam sem turma; ao remover professor, seus vínculos são retirados. O servidor impede remover ou inativar o último coordenador ativo e revoga sessões de contas inativadas/removidas.
- A redefinição restaura `12345678` em hash bcrypt, exige troca no próximo acesso, revoga sessões ativas e grava o evento `USER_PASSWORD_RESET` na auditoria. O servidor limita a ação aos usuários da escola do coordenador.

## Integração com backend

As APIs de usuários e turmas usam Prisma e Neon e validam sessão, papel de coordenação e `schoolId` em todas as ações. O UUID recebido na rota não concede autorização. Criação, edição e remoção registram autor, alvo, ação e instante em `AuditEvent`.

As listas ainda recebem todos os registros da escola e aplicam busca, filtro e paginação no navegador. Paginação e filtros no servidor serão necessários para escolas maiores. O vínculo professor-turma é muitos para muitos; o aluno tem um único `classId` ativo.

As ações enviam atualizações otimistas pelo contrato já usado pelos componentes. Em erro, a camada de dados mostra um toast de falha e recarrega o estado do servidor. A regra de acesso está em [papéis e regras de negócio](../produto/regras-de-negocio.md).
