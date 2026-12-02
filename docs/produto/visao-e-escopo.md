# Visão e escopo do MVP

## Objetivo

Apresentar à Secretaria Municipal de Educação uma plataforma de prática de matemática para escolas municipais. O professor escolhe questões, publica uma atividade para uma ou mais turmas e acompanha o desempenho coletivo e individual. O aluno encontra jogos bloqueados na vitrine; os jogos associados às suas atividades abertas ficam disponíveis para jogar.

O recorte confirmado é o **1º ao 5º ano do ensino fundamental**. A experiência deve usar linguagem apropriada a crianças e funcionar em telas de celular e computador. O sistema terá uma versão **PWA instalável**. A demonstração deve usar dados fictícios.

## Pessoas e valor entregue

| Pessoa | O que faz no MVP | Resultado esperado |
| --- | --- | --- |
| Aluno | Entra com código e senha, joga atividades liberadas, vê progresso e XP | Praticar conteúdos de matemática com retorno compreensível |
| Professor | Cadastra questões objetivas e subjetivas, cria e abre atividades para turmas, corrige respostas subjetivas, consulta diagnósticos | Identificar dificuldades por assunto, questão, turma e aluno |
| Coordenação | Administra professores, coordenadores, alunos e turmas da própria escola; associa professores às turmas | Manter acessos e vínculos escolares organizados |

Todos pertencem a uma escola. A criação de escolas e do primeiro coordenador por um perfil superior fica para uma fase posterior. Para a demonstração, a escola e o primeiro coordenador podem ser provisionados por processo administrativo controlado; isso não cria uma quarta interface de acesso no MVP.

## Jornada principal da demonstração

1. Coordenação entra na escola, cria uma turma e associa um ou mais professores e alunos.
2. Professor cadastra ou seleciona questões de um assunto do 1º ao 5º ano.
3. Professor monta uma atividade com um minigame disponível e a atribui a uma ou mais turmas.
4. Aluno vê a vitrine: jogos não liberados aparecem bloqueados; a atividade aberta aparece jogável e pode ser preparada para uso offline enquanto há conexão.
5. Aluno responde com ou sem conexão. O sistema registra as interações; quando offline, guarda a tentativa no dispositivo e a sincroniza depois. A correção oficial ocorre no servidor; subjetivas aguardam o professor.
6. Professor consulta visão da turma, abre um aluno e corrige uma resposta subjetiva.
7. Painel atualiza os indicadores e o ranking de XP da turma conforme as regras definidas.

## Escopo funcional confirmado

- Três acessos: aluno, professor e coordenação.
- Escolas, turmas, alunos, professores e coordenadores vinculados à mesma escola.
- Coordenação cria turmas e associa professores; a relação entre professor e turma é de muitos para muitos.
- Cadastro de questões objetivas e subjetivas pelo professor.
- Atividades destinadas a uma ou mais turmas, com abertura e fechamento pelo professor.
- Vitrine de jogos com bloqueio e liberação por atividade.
- **Dois ou três minigames simples** na primeira demonstração. Cada um terá regras e mecânica próprias, especificadas pelo idealizador antes de sua implementação.
- Correção **manual pelo professor** para respostas subjetivas.
- Dashboard da turma e do aluno com diagnóstico por assunto, acertos/erros e tempo de resposta.
- Ranking de XP dentro da turma.
- PWA instalável, com apresentação adaptada a telas móveis. Atividades preparadas previamente podem ser realizadas sem internet e sincronizadas após a reconexão.
- Primeiro acesso com troca obrigatória da senha inicial e novo login.

## Fora do escopo inicial

- Portal municipal para criar escolas e primeiros coordenadores.
- Inteligência artificial para corrigir respostas ou fazer diagnóstico.
- Comparação pública entre escolas ou turmas.
- Conteúdos de outras disciplinas e anos além do 1º ao 5º.
- Aplicativo móvel nativo, notificações push e integrações com sistemas escolares.

## Critérios de aceite da demonstração

- Um aluno de uma escola não acessa dados de outra escola ou turma.
- Uma atividade fechada não aceita novos inícios **online** e o jogo volta a aparecer bloqueado quando não houver outra atividade aberta que o libere. No Contra o Tempo, uma partida preparada antes do fechamento pode ser sincronizada com ticket válido, conforme [Contra o Tempo](contra-o-tempo.md).
- O professor vê dados apenas das turmas sob sua responsabilidade; a coordenação administra somente sua escola.
- O diagnóstico mostra seus números de base (por exemplo, 6 acertos em 10 questões), inclusive quando a amostra é pequena.
- A resposta subjetiva fica marcada como pendente até correção, sem ser tratada automaticamente como erro.
- O aluno vê no ranking da própria turma o primeiro nome e a inicial do sobrenome dos colegas.
- O PWA pode ser instalado em dispositivo compatível e abre com identidade visual própria.
- Uma atividade previamente preparada pode ser concluída sem internet; o aluno vê que o envio está pendente e, após a reconexão, vê a confirmação ou uma pendência que exige ação.
- O fluxo de troca de senha inicial obriga a sair e entrar com a nova senha.

Os detalhes ainda não confirmados estão em [Decisões e perguntas](../planejamento/decisoes-e-perguntas.md).
