# Laudo do revisor independente — item 2 (rotina reassinar.sh), recebido 06/11 ~01h0x (Agent general-purpose, só leitura)
VEREDITO: APROVADO COM RESSALVAS. Critérios no código; critério 1 provado no dado real (perfil 6f97e0d9 vence 13/11 03:56:25 UTC).
Conferido: --testar 26/26 (bash 3.2.57, PATH do plist); backup 15/15; controle --perfil-novo-no-fluxo backup=1, novo=0; set -u ok
(HORAS/AGORA nascem :234-236 antes de avisar_conta :265/:274); plist do LaunchAgents = repositório, 63 execuções, última saída 0;
python3 do PATH = /usr/bin/python3 3.9.6; filtro de bundle ok; .app sem extensões; fdef2b9d listava 00008130 (Bruno) + 00008140;
6f97e0d9 só 00008140; log 22× «vence 06/11 01:08» (31/10 17:39 → 06/11 00:13) + 1× «13/11 00:56»; tem_conta real = 0 (há conta).
ACHADOS:
1 (baixa) borda das 48 h: HORAS arredonda para baixo (:236) e decidir REINSTALA com 48 h 44 min, mas perfis_a_vencer (:113) exige
  ≤48 h em segundos → 1 rodada por ciclo recompila com o perfil velho e loga falso «NÃO renovou» (prova em simulação no scratchpad).
2 (média) «NÃO renovou» (:284-286) só vai ao log — sem aviso com som; se a Apple devolver o mesmo perfil, o app vence calado.
3 (média-baixa) conta listada mas sessão vencida: tem_conta só lê a lista; a compilação falha com outro erro → aviso genérico e só <12 h.
4 (baixa) régua perfil_novo_no_fluxo parcialmente cega: mutação APOSENT="" antes de compilar passa (rc 0); avisar_conta→avisar_se_perto
  no «No Accounts» passa (rc 0); apagar o devolver é pego (rc 1). avisar_conta nunca rodou; o texto do aviso não é testado →
  «critério 2 provado na catraca» (PLANO:1237) exagerado: provada a detecção da conta, não o aviso.
5 (baixa) PLANO:1210: o aviso sonoro antigo era «desbloqueie o iPhone perto do Mac» (backup :60/:159), não «falha na compilação».
6 (média, decisão de negócio) iPhone do Bruno: critério 3 do F1 (medir ou declarar fora) foi trocado no fecho; o perfil novo não
  lista o aparelho dele; a rotina nunca instalou nele (IPHONE :22). Dedução (não medição): o app dele já não abre desde 06/11 01:08.
7 (baixa) rotina morta no meio da compilação deixa o perfil em perfis-aposentados (não apaga; com conta o Xcode emite outro); sem
  trava contra launchd + --agora simultâneos.
NÃO VERIFICADO: renovação pelo launchd (só --agora manual; 1ª chance real ~10→11/11 madrugada, estimativa); o que a Apple faz com
perfil ainda valendo ~47 h; disparo/texto real do avisar.sh da conta; validade no iPhone do Bruno.
