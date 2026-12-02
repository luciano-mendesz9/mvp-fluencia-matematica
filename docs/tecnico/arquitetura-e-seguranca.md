# Arquitetura, operação e segurança

## Stack escolhida

- Frontend e backend web: Next.js com App Router e TypeScript, conforme o projeto já criado.
- Persistência: PostgreSQL na Neon, acessado por Prisma.
- Deploy planejado: Vercel.
- PWA instalável, com execução de atividades offline e sincronização posterior.
- Prisma, o adapter Neon e a autenticação estão configurados no código. Ainda é necessário fornecer credenciais e aplicar a migração em cada ambiente.

## Organização sugerida

- `app/`: páginas, layouts e pontos de entrada web por papel.
- `lib/` ou `server/`: autenticação, autorização, regras de atividade, avaliação e consultas de diagnóstico executadas no servidor.
- `prisma/`: schema e migrações quando a implementação começar.
- `docs/`: decisões de produto e operação.

O Next.js instalado é `16.4.6`; suas convenções devem ser conferidas nos guias locais antes de codificar. A autenticação atual verifica sessão e papel no servidor e usa `proxy.ts` como filtro inicial. As APIs de coordenação e professor confirmam escola e vínculo com a turma perto da fonte de dados; o fluxo de tentativas do aluno ainda não foi implementado. O projeto tem `cacheComponents` habilitado; os layouts privados usam Suspense e não compartilham cache de dados pessoais. Veja [Autenticação e provisionamento](autenticacao-e-provisionamento.md).

## PWA

- O MVP deve ter manifesto web, nome, ícones, cores e modo de exibição próprios, além de layout responsivo e experiência de instalação em navegadores/dispositivos compatíveis.
- O guia local do Next.js prevê `app/manifest.ts` ou `app/manifest.json` para o manifesto. A implementação exata será escolhida quando houver identidade visual.
- O usuário escolheu atividades offline. O desenho de pacote local, fila e validação está em [Atividades offline e sincronização](offline-e-sincronizacao.md). A implementação não deve presumir que um manifesto, sozinho, resolve o funcionamento offline.
- Evitar cache compartilhado de páginas privadas e dados de alunos. Proteger o uso em dispositivo compartilhado, limpar os dados locais no logout e impedir que outra conta abra a tentativa pendente. Notificações push não fazem parte do escopo definido.
- Verificar instalação, abertura e conclusão offline em dispositivos representativos da demonstração. Login inicial, validação final, correção e XP oficial dependem do servidor.

## Fronteiras de segurança

- Conferir permissões no servidor em cada leitura, alteração, abertura de atividade, envio de resposta e correção. Esconder um botão não basta.
- Usar uma biblioteca de autenticação/sessão adequada à versão instalada em vez de improvisar cookies ou tokens. A escolha da biblioteca fica para a implementação.
- Hash de senha com algoritmo adequado e verificação segura; nunca registrar senha ou hash em logs. A senha inicial `12345678` exige troca e deve ter uso restrito, tentativas limitadas e sessões anteriores revogadas ao redefinir.
- Cookies de sessão seguros, inacessíveis ao JavaScript do navegador, com expiração e revogação.
- Não enviar gabaritos ao aluno, hashes, dados de outras turmas ou relatórios completos de alunos não autorizados aos componentes do cliente. Professores autorizados recebem o gabarito das próprias atividades e questões publicadas.
- Operações sensíveis (criar/inativar usuários, redefinir senha, corrigir subjetiva, abrir/fechar atividade) precisam de trilha de auditoria mínima: autor, alvo, ação e instante.
- Dados de crianças: coletar apenas o necessário, restringir relatórios a pessoas autorizadas e usar dados fictícios na demonstração. Política de retenção e requisitos jurídicos/institucionais devem ser validados antes de uso real.

## Dados e implantação

- Usar conexão e variáveis de ambiente da Neon separadas por ambiente; credenciais não entram no Git nem em documentação preenchida.
- Migrações Prisma versionadas e aplicadas de forma controlada; dados de demonstração são separados de dados reais.
- Antes de publicar: testar fluxo de primeiro login, isolamento entre escolas/turmas, tentativa única, fechamento de atividade, correção subjetiva, recálculo de XP, leitura do dashboard, instalação PWA e sincronização após perda/reconexão de internet.
- O endereço de produção, projeto Vercel, banco Neon e rotina de provisionamento inicial permanecem pendentes.

## Referências locais consultadas

- `node_modules/next/dist/docs/01-app/01-getting-started/02-project-structure.md`
- `node_modules/next/dist/docs/01-app/02-guides/authentication.md`
- `node_modules/next/dist/docs/01-app/02-guides/data-security.md`
- `node_modules/next/dist/docs/01-app/02-guides/authentication-with-cache-components.md` (consultar em detalhe ao implementar autenticação)
- `node_modules/next/dist/docs/01-app/02-guides/progressive-web-apps.md`
- `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/01-metadata/manifest.md`
