# Decisões e perguntas de produto

## Decisões confirmadas

| Tema | Decisão |
| --- | --- |
| Finalidade | MVP para apresentar à Secretaria Municipal de Educação |
| Etapa escolar | 1º ao 5º ano do ensino fundamental |
| Acessos | Aluno, professor e coordenação; todos vinculados a uma escola |
| Criação de escolas | Interface de nível superior fica para depois do MVP |
| Banco e deploy | Prisma + Neon PostgreSQL; Vercel para deploy |
| Questões | Objetivas e subjetivas cadastradas pelo professor |
| Subjetivas | Correção manual pelo professor |
| Atividades | Professor abre/fecha e atribui a uma ou mais turmas; cada aluno tem uma tentativa por atividade |
| Turmas | Coordenação cria turmas e associa professores; relação muitos para muitos |
| Jogos da demonstração | Dois ou três minigames simples, cada um especificado individualmente pelo idealizador |
| Diagnóstico | Turma e aluno, considerando assunto, acertos/erros e tempo |
| Gamificação | Ranking de XP dentro da turma; cada minigame terá sua própria regra de XP |
| Ranking visto pelo aluno | Primeiro nome e inicial do sobrenome dos colegas da turma |
| Código do aluno | Prefixo municipal fixo `ITA` + ano de cadastro + sufixo de quatro dígitos, como `ITA2026.0001` |
| PWA | Instalável; atividades funcionam sem internet e sincronizam depois |
| Login | Adultos com email/senha; aluno com código/senha |
| Admin por terminal | Conta administrativa pode ser provisionada por comando, sem interface de admin nesta etapa |
| Senha inicial | `12345678`, troca obrigatória e novo login; professor e coordenação podem redefinir senha de aluno |

## Especificações futuras dos minigames

O idealizador informará as instruções de cada minigame individualmente. Para cada um, registrar antes de implementar: objetivo matemático, mecânica, público/ano, entradas do aluno, uso ou não do banco de questões, conclusão, eventos para o diagnóstico e fórmula de XP. Não presumir que todos usam o mesmo formato de questão ou pontuação.

## Próximas escolhas sugeridas

1. **Fechamento enquanto o aluno está offline:** A) aceitar até um prazo de sincronização anunciado ao professor; B) rejeitar ao sincronizar depois do fechamento; C) professor decide caso a caso. Sem conexão, o dispositivo não recebe o fechamento imediatamente.
2. **Tentativa interrompida:** A) retomar de onde parou no mesmo dispositivo; B) considerar encerrada; C) professor pode liberar reinício excepcional.
3. **Conflito entre dispositivos:** se o aluno fizer a mesma atividade em dois dispositivos offline, qual tentativa vale? Proposta: aceitar a primeira sincronizada e sinalizar a outra para revisão, sem duplicar XP.
4. **Dispositivo compartilhado:** exigir uma confirmação local antes de reabrir atividade preparada para uso offline? Definir como proteger respostas pendentes quando outro aluno usa o mesmo aparelho.
5. **Período do ranking:** A) acumular no ano letivo; B) por bimestre; C) por atividade. O desempate também precisa de regra.
6. **Capacidade dos códigos:** se houver mais de 9.999 alunos novos no município em um ano, devemos ampliar o sufixo ou adotar outro padrão. Isso pode ser decidido antes da expansão.

## Questões que podem esperar até depois das escolhas acima

- Catálogo de assuntos por ano escolar e alinhamento curricular desejado.
- Se questões são reutilizáveis por todos os professores da escola ou somente pelo autor.
- Se a coordenação também verá diagnósticos pedagógicos.
- Como alunos serão incluídos no início: cadastro manual, importação CSV ou ambos.
- Se a resposta subjetiva será apenas texto ou também aceitará desenho/imagem em fase posterior.
- Prazo automático para atividades e reabertura.
- Política institucional de retenção, consentimento/avisos e identificação dos alunos na apresentação.

## Sequência de construção proposta

1. Fechar as escolhas principais desta página e o roteiro de demonstração.
2. Implementar escola provisionada, contas, turmas, autenticação e permissões.
3. Receber especificações individuais e implementar banco de questões, atividades, vitrine e dois ou três jogos.
4. Implementar respostas, correção manual e diagnóstico.
5. Implementar XP/ranking por regra de cada jogo, PWA com fila offline e sincronização, dados fictícios de demonstração e revisão visual do fluxo completo.
