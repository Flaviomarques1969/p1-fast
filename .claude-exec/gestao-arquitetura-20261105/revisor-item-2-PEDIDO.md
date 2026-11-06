# Pedido ao revisor independente do item 2 (lançado 06/11 ~00h57 na conversa anterior; resultado pode não ter chegado)
Se o laudo não estiver em revisor-item-2-20261106.md, relançar um Agent general-purpose (nunca fork), SÓ LEITURA, com:
- Rotina nova /Users/imac/Projetos/p1fast-reassinar-celular/reassinar.sh × antiga reassinar.sh.bak-antes-perfil-novo-20261106 (diff).
- Rodar `bash reassinar.sh --testar` (seguro) e o controle `bash reassinar.sh --perfil-novo-no-fluxo reassinar.sh.bak-antes-perfil-novo-20261106` (tem de sair 1). NUNCA rodar sem argumento nem --agora.
- Critério: (1) com conta no Xcode, perfil NOVO sempre que faltar ≤48 h; (2) sem conta, aviso exato; (3) perfil tirado do cache nunca apagado, volta se a compilação falhar, sem sobrescrever perfil novo.
- Procurar: perda de perfil, cache vazio sem conta, laço, set -u (HORAS/AGORA em avisar_conta), PATH do launchd, bash 3.2, perfil de outro app, Apple devolvendo o mesmo perfil.
- Conferir números: fdef2b9d vencia 06/11 04:08:41 UTC; 6f97e0d9 criado 06/11 03:56:25 UTC, vence 13/11 03:56:25 UTC, ProvisionedDevices só 00008140-…; 22 compilações com «vence 06/11 01:08» no log.txt; perfil antigo (estado/perfis-aposentados/) listava 00008130-… (Bruno)?
- Entregar veredito + achados (arquivo:linha, prova, gravidade) + o que não deu para verificar; salvar em revisor-item-2-20261106.md.
