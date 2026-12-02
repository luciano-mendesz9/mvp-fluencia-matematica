# Papéis e regras de negócio

## Organização escolar

- `Escola`: UUID, nome, endereço e código INEP único. O INEP é armazenado como **texto**, para não perder zeros à esquerda.
- Coordenador, professor, turma e aluno sempre pertencem a uma escola.
- A coordenação cria turmas e associa professores da mesma escola. Uma turma pode ter vários professores, e um professor pode atuar em várias turmas.
- **Proposta para o MVP:** cada turma possui ano escolar, nome/identificador, ano letivo e status. Cada aluno tem uma turma ativa por vez; o histórico de remanejamento pode ser preservado.
- Os vínculos entre usuários, turmas, questões e atividades precisam ser validados também no servidor: IDs enviados pelo navegador não autorizam acesso por si só.

## Permissões

| Ação | Aluno | Professor | Coordenação |
| --- | --- | --- | --- |
| Jogar atividade aberta atribuída à própria turma | Sim | Não | Não |
| Ver o próprio progresso e XP | Sim | Não | Não |
| Criar/editar/inativar turmas e associar professores da escola | Não | Não | Sim |
| Criar/editar questões próprias da escola | Não | Sim | Não previsto |
| Criar, abrir e fechar atividades para turmas sob sua responsabilidade | Não | Sim | Não previsto |
| Corrigir respostas subjetivas das próprias atividades | Não | Sim | Não previsto |
| Ver diagnósticos das turmas sob sua responsabilidade | Não | Sim | Não previsto |
| Cadastrar/editar/inativar professores e coordenadores da escola | Não | Não | Sim |
| Cadastrar/editar/inativar alunos de turma sob sua responsabilidade | Não | Sim, se estiver vinculado à turma; validado no servidor | Sim |
| Redefinir senha de aluno da escola | Não | Sim, se for de turma sob sua responsabilidade | Sim |
| Redefinir senha de professor ou coordenador da escola | Não | Não | Sim |

O limite do professor ao redefinir a senha de aluno é uma **proposta para o MVP** que evita acesso fora de suas turmas. A possibilidade de coordenadores consultarem diagnósticos ainda depende de decisão.

## Identidade e primeiro acesso

- Professor e coordenação entram com **email e senha**. Aluno entra com **código de acesso e senha**, sem exigir email.
- Para professor ou aluno criado pela coordenação, a senha inicial é `12345678` (os dígitos de 1 a 8). A senha é armazenada somente como hash.
- No primeiro login, o usuário deve definir nova senha. A sessão de primeiro acesso serve apenas para trocar a senha; após a troca, ela é encerrada, e o usuário precisa entrar novamente.
- Professor ou coordenação podem redefinir a senha de um aluno para `12345678`, seguindo o limite de acesso da tabela. A coordenação também pode redefinir a senha de professor ou coordenador da própria escola. Isso volta a exigir troca e novo login. A redefinição de senha pela interface do professor está disponível para alunos ativos de turmas atribuídas a ele.
- Contas inativas não entram no sistema. Criar ou redefinir senha deve invalidar sessões anteriores da pessoa afetada.
- Não existe auto cadastro público no MVP.

### Código do aluno

O formato solicitado é `ITA2026.0001` até `ITA2026.9999`, com sufixo aleatório de quatro dígitos. `ITA` é o **prefixo municipal fixo** e `2026` representa o **ano de cadastro**; o ano muda nos cadastros futuros. **Proposta:** gerar o código no servidor, tentar novamente em caso de colisão, impor unicidade no banco e nunca usar `0000`. Como o código é usado sozinho no login, sua unicidade precisa ser global. O limite de 9.999 códigos por ano, considerando todo o município, deve ser tratado antes de expansão.

## Questões e atividades

- Questão objetiva: enunciado, assunto matemático, ano escolar, alternativas e gabarito. **Proposta:** uma única alternativa correta no MVP.
- Questão subjetiva: enunciado, assunto, ano escolar e orientação/resposta esperada opcional para o professor. O aluno envia texto; o professor registra pontuação e feedback.
- Cada minigame é individual. Mecânica, modo de usar questões, correção e XP serão especificados separadamente pelo idealizador. Não há formatos de jogo ou regra compartilhada de pontuação definidos agora.
- O banco global de questões aceita contribuições de professores de qualquer escola, mostra autor e escola e só publica após ação do autor. O autor pode editar, retirar da publicação ou excluir sua questão; outros professores podem copiar questões publicadas para atividades. A cópia pode ser editada sem alterar a original. Essas ações são persistidas no banco pela área do professor. **Proposta:** depois de aberta e respondida, a configuração de uma atividade fica congelada para preservar o diagnóstico histórico.
- O professor escolhe um minigame disponível e monta a atividade para uma turma da escola pela qual é responsável na interface atual. O suporte a várias turmas por atividade pode ser definido depois.
- Estado mínimo: rascunho, aberta e fechada. Só uma atividade aberta e atribuída ao aluno pode ser preparada para uso offline ou iniciada online. Ao fechar, novos inícios online são bloqueados; respostas já aceitas permanecem no histórico. O destino de uma tentativa offline ainda não sincronizada precisa de regra própria.
- Cada aluno tem **uma tentativa por atividade**. O início, envio e conclusão devem ser persistidos para impedir uma segunda tentativa. A tentativa local e a tentativa confirmada pelo servidor representam a mesma participação, identificada por um ID estável; o tratamento de interrupção e conflito entre dispositivos ainda precisa ser definido.
- Reabertura, prazo e pausa ainda dependem de decisão.
- Um mesmo minigame pode aparecer várias vezes na vitrine se houver atividades distintas; a interface deve identificar a atividade e a turma para evitar confusão.

## Regras de consistência

- Não excluir fisicamente registros com respostas ou XP; usar inativação/arquivamento para preservar diagnóstico e auditoria.
- O servidor confere escola, turma, estado da atividade e identidade do aluno ao iniciar e ao enviar respostas.
- A lista geral de atividades não envia gabaritos. O Contra o Tempo entrega o gabarito somente no pacote de jogo do aluno autorizado para permitir feedback offline; essa decisão tem o limite de integridade descrito em [Contra o Tempo](contra-o-tempo.md).
- Uma tentativa offline é local e **pendente** até confirmação do servidor. Reenvios da mesma tentativa não criam nova participação, resposta ou XP. A regra para sincronizar após fechamento está em [Atividades offline e sincronização](../tecnico/offline-e-sincronizacao.md).
- Ao cadastrar coordenadores, evitar que uma escola fique sem nenhum coordenador ativo.
