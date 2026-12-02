# Fluência Matemática — documentação do MVP

Este diretório guarda as decisões do produto, as regras e o estado do MVP para apresentação à Secretaria Municipal de Educação. A autenticação, os cadastros da coordenação e a área do professor usam o banco; as telas do aluno consultam dados reais; os minigames jogáveis são Contra o Tempo e Tabuada Flash.

## Leitura sugerida

1. [Visão e escopo](produto/visao-e-escopo.md) — público, proposta, jornada de demonstração e limites do MVP.
2. [Papéis e regras de negócio](produto/regras-de-negocio.md) — escola, acessos, atividades e permissões.
3. [Diagnóstico e gamificação](produto/diagnostico-e-gamificacao.md) — indicadores, feedback e XP.
4. [Modelo de dados](tecnico/modelo-de-dados.md) — entidades, relações e restrições propostas.
5. [Arquitetura e segurança](tecnico/arquitetura-e-seguranca.md) — Next.js, Prisma, Neon, Vercel e proteção de dados.
6. [Atividades offline e sincronização](tecnico/offline-e-sincronizacao.md) — dados locais, envio posterior e conflitos.
7. [Decisões e perguntas](planejamento/decisoes-e-perguntas.md) — o que já foi escolhido e o que falta escolher.
8. [Frontend do aluno](tecnico/frontend-aluno.md) — rotas, avatar, dados reais e vitrine de jogos.
9. [Frontend da coordenação](tecnico/frontend-coordenacao.md) — dashboard e CRUD de usuários e turmas integrados ao banco.
10. [Frontend do professor](tecnico/frontend-professor.md) — atividades, banco de questões, turmas e correção integrados.
11. [Backend do professor](tecnico/backend-professor.md) — modelo, APIs, permissões, migração e integração.
12. [Backend do aluno](tecnico/backend-aluno.md) — isolamento, avatar, XP e migrações.
13. [Autenticação e provisionamento](tecnico/autenticacao-e-provisionamento.md) — configuração, migração, comandos e limites atuais.
14. [Contra o Tempo](produto/contra-o-tempo.md) — mecânica, pontuação, uso offline, APIs e verificação.
15. [Tabuada Flash](produto/tabuada-flash.md) — geração, modos de resposta, diagnóstico e verificação.

## Convenções

- **Definido**: pedido explícito do idealizador ou resposta já confirmada.
- **Proposta para o MVP**: solução de trabalho para viabilizar a primeira versão; pode mudar após as perguntas pendentes.
- **Pendente**: decisão que não deve ser presumida como regra final.

Ao alterar uma regra, atualize o documento correspondente e o registro de decisões. Antes de implementar código Next.js, leia o guia pertinente em `node_modules/next/dist/docs/`, como exige o `AGENTS.md` deste repositório.
