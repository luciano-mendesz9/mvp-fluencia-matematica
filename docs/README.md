# Fluência Matemática — documentação do MVP

Este diretório guarda as decisões do produto, as regras e o estado do MVP para apresentação à Secretaria Municipal de Educação. A autenticação, os cadastros da coordenação e a área do professor usam o banco; as telas do aluno consultam dados reais; os jogos implementados são Contra o Tempo, Tabuada Flash e as cinco primeiras fases de Vida Matemática.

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
16. [Aventura do cotidiano — personagens](produto/aventura-cotidiano/personagens.md) — storysheets de Souzinha e Fernanda e orientação para futuras cenas e sprites.
17. [Vida Matemática](produto/vida-matematica.md) — fases implementadas, arte, acesso temporário às fases, offline e padrão de expansão.
18. [Biblioteca de sprites](produto/aventura-cotidiano/sprites.md) — 24 sprites de Souzinha e Fernanda, doze poses por personagem, e contrato para os diálogos.
19. [Vida Matemática — fase 2](produto/aventura-cotidiano/fase-02-encomenda-padaria.md) — cenas, falas, desafios e arte implementada.
20. [Vida Matemática — fase 3](produto/aventura-cotidiano/fase-03-horta-da-praca.md) — horta da praça, geometria, cálculos, cinco cenários e arte implementada.
21. [Vida Matemática — fase 4](produto/aventura-cotidiano/fase-04-carrinho-sem-saldo.md) — compra online simulada, saldo insuficiente, números negativos, cálculos e arte implementada.
22. [Vida Matemática — fase 5](produto/aventura-cotidiano/fase-05-pizza-para-tres.md) — frações e divisão de pizzas, fatias e conta entre três amigos.

## Convenções

- **Definido**: pedido explícito do idealizador ou resposta já confirmada.
- **Proposta para o MVP**: solução de trabalho para viabilizar a primeira versão; pode mudar após as perguntas pendentes.
- **Pendente**: decisão que não deve ser presumida como regra final.

Ao alterar uma regra, atualize o documento correspondente e o registro de decisões. Antes de implementar código Next.js, leia o guia pertinente em `node_modules/next/dist/docs/`, como exige o `AGENTS.md` deste repositório.
