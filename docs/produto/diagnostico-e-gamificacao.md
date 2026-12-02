# Diagnóstico, feedback e gamificação

## Registro mínimo por resposta

Para gerar feedback verificável, cada minigame deve registrar aluno, atividade, assunto matemático, interação ou questão, momento, duração aproximada e resultado. XP concedido oficialmente é registrado pelo servidor após validação. Quando houver resposta subjetiva, registrar também a correção e o comentário do professor. O assunto e o ano escolar devem ficar associados ao resultado histórico mesmo se o catálogo mudar. O esquema específico de eventos será definido junto com cada minigame.

O tempo pode ajudar a localizar questões difíceis, mas é um sinal imperfeito: leitura, distrações, acessibilidade e conexão influenciam a medida. Mostrar o tempo com contexto, sem convertê-lo sozinho em uma nota de competência. **Proposta:** medir no cliente o intervalo visível de cada questão, validar limites plausíveis no servidor e sinalizar tempo ausente ou anômalo.

## Dashboard do professor

### Turma

- Quantos alunos receberam a atividade, iniciaram, concluíram e estão pendentes.
- Acertos, erros e questões aguardando correção, com numerador/denominador explícitos.
- Desempenho por assunto matemático e por questão.
- Distribuição dos tempos de resposta, sem ocultar amostras pequenas.
- Alunos que precisam de atenção, com motivo concreto: por exemplo, erros recorrentes em adição ou atividade incompleta.
- Evolução entre atividades comparáveis, quando existir histórico suficiente.

### Aluno

- Atividades atribuídas e estado de cada uma.
- Acertos/erros por assunto e exemplos de questões com dificuldade.
- Tempo de resposta contextualizado e evolução ao longo das atividades.
- Respostas subjetivas pendentes/corrigidas, pontuação e feedback do professor.
- XP obtido na turma, sem transformar XP em avaliação pedagógica.

Os relatórios devem ser **descritivos**. Com poucas questões ou atividades, mostrar “dados insuficientes para tendência” em vez de afirmar domínio ou dificuldade definitiva. Nunca inferir diagnóstico clínico ou capacidade geral do aluno.

## Correção

- Objetivas: corrigidas no servidor com gabarito, após envio válido, quando o minigame usar questões objetivas. Uma resposta feita offline fica com avaliação oficial pendente até sincronizar.
- Subjetivas: o professor lê a resposta e atribui resultado/pontuação e feedback. Até então, a resposta é **pendente**, não errada.
- **Proposta:** o professor pode revisar sua correção; a alteração precisa atualizar os agregados e registrar quando e por quem ocorreu.
- O cálculo de XP ligado a subjetivas só é fechado após correção, se essas questões contarem para XP.

## XP e ranking

O ranking é **por turma**. O aluno vê sua posição e a lista de colegas da própria turma com **primeiro nome e inicial do sobrenome**; o professor vê a identificação completa da turma. A coordenação só verá o ranking se esse acesso for aprovado. O ranking de uma turma não mistura escolas ou anos letivos.

**Definido:** cada minigame terá sua própria regra de XP, informada junto com sua especificação. O sistema soma esses ganhos para o ranking da turma. O modelo `XpEvent` já guarda aluno, turma, atividade opcional, origem única, valor e motivo para preparar idempotência e auditoria. Ainda não há concessão automática nem regra de pontuação. Revisões de correção devem produzir compensações registradas. Nenhum minigame pode conceder XP duas vezes pela mesma ação válida.

Durante o uso offline, qualquer pontuação exibida é **provisória**. O ranking e o dashboard do professor usam apenas tentativas sincronizadas e aceitas pelo servidor; a interface do aluno distingue claramente “pendente de envio” de “confirmado”. O tempo medido no dispositivo é informado como estimativa, pois o relógio local pode estar incorreto.

Cada aluno tem uma tentativa por atividade. Ainda faltam as regras de XP de cada minigame, desempate, período do ranking e tratamento de atividades interrompidas. Essas decisões estão em [Decisões e perguntas](../planejamento/decisoes-e-perguntas.md). Até lá, nenhum número de XP é regra fechada.
