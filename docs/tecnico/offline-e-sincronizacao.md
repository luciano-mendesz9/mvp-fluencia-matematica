# Atividades offline e sincronização

## Decisão de produto

O Contra o Tempo permite jogar sem internet após a atividade ter sido **preparada no dispositivo enquanto havia conexão**; baixar conteúdo novo, entrar pela primeira vez e confirmar resultados exigem contato com o servidor. Este documento também registra intenções para futuros minigames; o contrato implementado do primeiro jogo está em [Contra o Tempo](../produto/contra-o-tempo.md).

O fluxo deve ser visível para a criança: **disponível offline → em andamento → aguardando envio → confirmado**. Erro ou conflito aparece como **precisa de atenção**, com orientação simples para procurar o professor, sem apagar a tentativa local.

## Fluxo proposto

1. Enquanto online, o aluno autenticado prepara uma atividade aberta e atribuída à sua turma. O sistema salva um pacote com o conteúdo e recursos necessários ao minigame e identificação da conta. No Contra o Tempo, o pacote inclui o gabarito para feedback local imediato; essa exceção e seu limite de integridade estão documentados na página do jogo. O pacote não contém senhas nem tokens de sessão.
2. O aluno joga sem internet. Progresso e respostas são gravados localmente após cada etapa, para resistir a fechamento do app ou queda de energia. Uma atividade iniciada continua sendo **a mesma tentativa**, mesmo após abrir o app novamente.
3. Ao concluir, o app coloca a tentativa numa fila local com ID estável e mostra que o envio está pendente. Reabrir o app ou tocar em “tentar enviar novamente” não cria outra tentativa.
4. Com conexão e sessão válida, o app envia o pacote ao servidor. O servidor verifica conta, escola, turma, atribuição, versão da atividade e política de fechamento; valida os eventos e grava tentativa, respostas e XP em operação idempotente.
5. O servidor devolve confirmação ou motivo de conflito. Só então a tentativa entra no dashboard e no ranking oficial. O app mostra a confirmação e remove dados locais que não precisam mais ser guardados.

O envio automático deve ser tentado quando o app detectar conexão e estiver aberto. Um botão de envio manual permite recuperação quando o navegador não executar tarefas em segundo plano. A correção de subjetivas continua aguardando o professor depois de sincronizar.

## Uma tentativa e conflitos

- O banco impõe uma tentativa aceita por aluno e atividade; o mesmo `clientAttemptId` e os mesmos IDs de eventos podem ser reenviados sem duplicar respostas ou XP.
- Um envio vindo de outra conta, turma ou atividade é rejeitado. Dados informados pelo dispositivo não substituem a sessão e os vínculos conferidos pelo servidor.
- Se duas tentativas diferentes surgirem em dispositivos distintos, a política de escolha ainda precisa ser confirmada. O servidor não pode aceitar ambas nem somar o XP duas vezes.
- **Pendente:** quando o professor fecha a atividade durante o período offline, decidir se o resultado já iniciado será aceito, rejeitado ou submetido a revisão. O aparelho desconectado não consegue observar o fechamento; a interface do professor deve deixar claro o efeito da regra escolhida.

## Dados no dispositivo e segurança

- Usar armazenamento local apropriado para conteúdo e fila de respostas (proposta: IndexedDB), separado por conta. Cache do service worker deve se limitar aos recursos necessários para abrir a interface e os minigames; respostas e dados pessoais não entram em cache compartilhado entre contas.
- Não guardar senha, hash de senha ou token de sessão em armazenamento acessível a scripts. O Contra o Tempo guarda gabarito e ticket de partida no IndexedDB, por conta e atividade, como exceção necessária para feedback offline. Um resultado só entra no XP oficial após confirmação do servidor.
- No Contra o Tempo, as chaves locais incluem o ID do aluno. Ao sair da conta, o app avisa antes se há envios pendentes e limpa o armazenamento e o cache do jogo. Como o gabarito é entregue ao navegador, não usar este modo em aparelho compartilhado sem controle de sessão e limpeza confiáveis.
- O navegador pode eliminar armazenamento local. Mostrar ao aluno que uma tentativa pendente ainda está somente no dispositivo e incentivar a sincronização assim que houver internet; não prometer recuperação de dados que nunca chegaram ao servidor.

## Casos de verificação futura

- Preparar online, jogar offline, fechar e reabrir o PWA, concluir, reconectar e confirmar uma única tentativa.
- Reenviar o mesmo pacote várias vezes sem duplicar respostas ou XP.
- Trocar de conta ou sair com tentativa pendente sem revelar conteúdo a outro aluno.
- Professor fechar a atividade enquanto o aluno está offline, conforme a política que vier a ser escolhida.
- Duas tentativas da mesma atividade em dispositivos diferentes; sessão expirada ao reconectar; falha parcial durante o envio.

## Referência da versão instalada

O guia `node_modules/next/dist/docs/01-app/02-guides/progressive-web-apps.md` descreve manifesto e service worker e distingue instalação de suporte offline. O mecanismo concreto de cache, fila e sincronização deverá ser escolhido na implementação conforme o Next.js instalado e os requisitos desta página.
