# Registro de correções — P1 Fast

Formato: data · CATEGORIA · arquivo/sintoma · o que era · correção · teste/prova. Consultar ANTES de editar.

## 2026-11-08 · CODIGO · ios/p1fast-tv/Sources/SeguidorSuave.swift · #tv-app #carro #movimento
Situação: Apple TV: ele pediu carro fiel ao GPS e sem tranco (08/11)
Erro: carro e bolinha do mapa andavam aos saltos entre as leituras do GPS
Causa: a posição ia em linha reta até cada leitura nova, com mudança brusca de direção a cada ponto
Correção: SeguidorSuave.swift + TelaGeral (commit 457d5953e); instalado na Apple TV 18:54:13
Verificação: cópia limpa do commit: smoke:tv-app/seguidor 21 ok 0 falha, smoke:arquitetura 65/0, velocidades 62/62 (testes.log). Simulação em dado real: tranco 0,0406 -> 0,0103-0,0133 (sim-seguidor.mjs), atraso 117 -> 167-200 ms. Vídeo do simulador é só indicativo: janelas não coincidiram no trecho. Apple TV real NÃO medida.
Reincidência: 0

## 2026-07-11 · CÓDIGO · vigia-canal.sh × p1-comms.sh enviar (canal claude-comms) · "Enviado" FALSO, recado sumiu
Sintoma: `p1-comms.sh enviar` imprimiu "Enviado: ...224217Z...", mas o arquivo não existia no disco nem no repositório e o push disse "up-to-date".
Causa: a vigia (`vigia-canal.sh`, background) faz `git reset --hard origin/claude-comms` a cada 60s NA MESMA pasta do canal; correu contra o enviar e descartou o commit local (ac3815781) antes do push — o push ficou sem nada.
Correção: reenviei por git puro e VERIFIQUEI (arquivo no disco + commitado + HEAD==origin==2f85f97d8). Regra nova: ao ENVIAR no canal, PAUSAR a vigia antes OU conferir `HEAD==origin` depois de todo envio; nunca confiar no "Enviado" do script sem verificar.
Prova: reflog mostrou 5× `reset: moving to origin/claude-comms` engolindo ac3815781; após o reenvio, 2f85f97d8 presente no disco e no GitHub (HEAD==origin).
Lição: vigia com `reset --hard` + envio compartilham a mesma pasta = corrida; enviar durante a vigia perde o recado silenciosamente. Sempre verificar HEAD==origin após enviar.

## 2026-07-11 · CÓDIGO · project.yml/Info.plist (integração Home) · cockpit abria certo e DEPOIS entortava (dupla rotação)
Sintoma: Flávio — "a tela aparece certa, aí entra aquela anterior na posição errada".
Causa: a base de ontem liberou Landscape nativo no project.yml/Info.plist; a oficial trava o app em PÉ e gira o
cockpit na mão. Com os dois, o iOS girava a janela DEPOIS do overlay já girado → dupla rotação com atraso.
Correção: project.yml + Info.plist restaurados da oficial (só Portrait; grep Landscape = 0 no plist gerado);
reempacotado e reinstalado. Prova: BUILD SUCCEEDED + app relançado; confirmação visual do Flávio pendente.
Lição: a arquitetura de rotação tem 4ª peça — a PERMISSÃO de orientação (project.yml/Info.plist); no merge ela
também tem que vir do mesmo lado que gate+apresentação+tela.

## 2026-07-11 · CÓDIGO · ContentView (integração Home) · cockpit desenhou EM PÉ na tela deitada (posição errada)
Sintoma: foto do Flávio — painel do cockpit girado 90° dentro da paisagem.
Causa: o merge misturou DUAS arquiteturas de rotação: ficou o ContentView da base (virada nativa, cockpit sem
ângulo) com o OrientationGate/CockpitPilotoView oficiais (overlay que RECEBE o ângulo do giro). Metade de cada = tela deitada errada.
Correção: transplantado o bloco de apresentação OFICIAL inteiro no ContentView (overlay sempre montado,
opacidade pelo ângulo, tela cheia, launch args de teste). Prova: BUILD SUCCEEDED + reinstalado no iPhone;
confirmação visual do Flávio pendente (NÃO VERIFICADO por foto minha — aparelho físico).
Lição: rotação é ARQUITETURA em 3 peças (gate + apresentação + tela) — no merge, as 3 têm que vir do MESMO lado.

## 2026-07-11 · CONDUTA · integração da Home partiu de base VELHA (68813c12) e regrediu o cockpit no iPhone (2ª rodada do conserto)
Sintoma: mesmo após repor cockpit-app.html, Flávio reportou o cockpit "todo bagunçado" — faltava o ecossistema
inteiro de hoje (coach-card/miolo/zoom, régua de rotação 45°/29° do Flávio, Assistir com reconexão silenciosa).
Causa: 68813c12 ("main local" de ontem 18h11) NÃO era ancestral da linha oficial de hoje — eram linhas IRMÃS;
repor 1 arquivo não repõe a família. Correção: merge da linha oficial (8cf295e0) na integração; conflitos
resolvidos com "oficial vence no produto" + rotação 100% oficial (AppDelegate da base descartado) + Assistir
mesclado em 3 vias (reconexão oficial + modo demonstração preservado); diários unificados por união de blocos.
Prova: BUILD SUCCEEDED no aparelho físico; app reinstalado/relançado; validação visual do Flávio pendente.
Lição: base de orquestração = SEMPRE a ponta da linha oficial ATUAL no dia (conferir git log do worktree principal
antes do dispatch), e "recuperar tela" = recuperar a FAMÍLIA de arquivos, não o arquivo solto.

## 2026-07-11 · CONDUTA · instalação da Home nova regrediu a tela do cockpit do piloto no iPhone
Sintoma: Flávio notou que o aparelho perdeu a última versão do cockpit (corrigida hoje 12h08, aprovada "perfeito").
Causa: as linhas da Home partiram do ponto 68813c12 (ontem 18h11), ANTERIOR à correção do cockpit (c9cdb82a, hoje
12h08); instalar o app inteiro a partir dessa base sobrescreveu o cockpit no aparelho com a versão velha. NADA se
perdeu no computador — a versão certa estava na pasta oficial.
Correção: cockpit-app.html + CockpitPilotoView.swift recuperados de c9cdb82a na linha de integração; reempacotado e
reinstalado. Prova: md5 fe3558dd (versão de hoje) conferido DENTRO do pacote instalado; app relançado no aparelho.
Lição: antes de instalar app inteiro no aparelho a partir de linha antiga, comparar a base com a versão oficial
ATUAL (arquivos aprovados hoje podem ser mais novos que a base) — instalar app é operação de APARELHO inteiro,
não só da tela nova.

## 2026-07-11 · CÓDIGO · instalação no iPhone (home-integracao) · app subiu SEM as chaves do servidor ("servidor não está configurado")
Sintoma: app instalado do ambiente de integração acusou servidor não configurado na tela.
Causa: `Config/.env.xcconfig` (chaves Supabase) NÃO é versionado — ambiente isolado novo nasce sem ele; o
empacotamento passa mesmo assim (a J2 já tinha documentado esse passo e a integração não o repetiu p/ aparelho).
Correção: copiado o .env.xcconfig da pasta oficial pro ambiente de integração; reempacotado e reinstalado no
iPhone 16 Pro Max. Prova: BUILD SUCCEEDED + app relançado no aparelho; confirmação visual do Flávio pendente.
Lição: TODA instalação a partir de ambiente isolado começa conferindo `Config/.env.xcconfig` presente.

## 2026-07-11 · CONDUTA · entrega J5 Home Dia de Pista · fiação do ContentView pronta mas FORA do registro (REINCIDÊNCIA do padrão da J2)
Sintoma: relatório da J5 declarava ContentView +31 no delta; a linha não tinha o arquivo — estava só preparado, sem registrar.
Causa: janela fechou a entrega sem conferir `git status` (mesmo erro da J2 no mesmo dia).
Correção: coordenador auditou o conteúdo (prontidão SOMENTE LEITURA, nil honesto) e registrou na linha da J5.
Prova: `git log` da linha mostra o registro; diff conferido linha a linha antes.
Lição: instrução pros próximos mandatos: "entrega só fecha com `git status` LIMPO e conferido" — 2ª ocorrência no mesmo dia.

## 2026-07-11 · CONDUTA · entrega J4 Garagem · cache de empacotamento (build-sim, ~7.200 arquivos) registrado na linha por auto-save
Sintoma: diff da linha da J4 com 7.223 arquivos — quase tudo `ios/p1fast-ios/build-sim/` (cache do xcodebuild com -derivedDataPath dentro do repositório).
Causa: J4 apontou a pasta de empacotamento pra dentro do projeto e o auto-save registrou o lixo junto.
Correção: coordenador tirou a pasta do registro (git rm --cached) e acrescentou `build-sim/` ao .gitignore na linha da J4;
trabalho real preservado (GaragemView + HubMockLauncher + fotos). Prova: diff da linha caiu de 7.223 para 9 arquivos.
Lição: -derivedDataPath NUNCA dentro do repositório (usar /tmp); auditoria confere o TAMANHO do diff antes de aprovar.

## 2026-07-11 · CÓDIGO · ios/p1fast-core/Package.resolved (J4 Home "Dia de Pista") · xcodegen/xcodebuild mexeu no arquivo tracked (ADR-022)
Sintoma: após `xcodegen generate` + `xcodebuild` no worktree, `git diff --stat main` acusou `Package.resolved` com 72 deleções.
Causa: a geração/resolução SPM reescreve o `Package.resolved` (é a armadilha recorrente já em memória global). ADR-022: é tracked, não deletar/zerar.
Correção: `git checkout main -- ios/p1fast-core/Package.resolved`. Prova: `git diff --stat main -- ...Package.resolved` vazio (bate com main). Lição: depois de gerar/empacotar iOS, conferir se o Package.resolved foi mexido e restaurar de main ANTES de entregar.

## 2026-07-11 · CÓDIGO · GaragemView.swift ScrollViewReader (J4) · `.id()` no `Group` não dá alvo pro scrollTo
Sintoma: prova por foto rolava só até o eyebrow da seção; as 2 linhas ficavam fora da tela.
Causa: a seção era um `Group` (2 filhos irmãos no VStack pai) — `.id()` no Group não tem frame único, então `proxy.scrollTo(anchor:.bottom)` ancorava errado.
Correção: seção virou `VStack` (um só frame) com o `.id`; scroll instantâneo (sem `withAnimation`) + delay 0.6s. Prova: foto `1-garagem-secao.png` mostra a seção inteira. Lição: alvo de `scrollTo` precisa ser uma view com frame concreto, não um `Group`.

## 2026-07-11 · CONDUTA · entrega J2 Home Dia de Pista · componente pronto mas FORA do registro da linha de trabalho
Sintoma: relatório da J2 dizia 2 componentes; o registro da linha só tinha MelhorVoltaCard — AoVivoRow.swift
estava solto (untracked) no ambiente isolado e se perderia numa limpeza.
Causa: J2 registrou só o 1º arquivo e fechou a entrega sem conferir `git status`.
Correção: coordenador conferiu o status na auditoria, registrou o arquivo (a6556b0d) e validou conteúdo (sem emoji,
sem vermelho, assinatura do contrato). Prova: `git log` mostra o arquivo na linha; fotos dos 3 estados conferidas.
Lição: auditoria de entrega SEMPRE confere o `git status` do ambiente da janela — relatório não é prova de registro.

## 2026-07-11 · CÓDIGO · cockpit-app.html (app iOS) · montador transplantou o ESTILO de adaptação mas esqueceu o REDIMENSIONADOR
Sintoma: no iPhone real a tela saiu do padrão (painel sem escala, cortado à direita, descentrado — foto do Flávio).
Causa: a cópia antiga tinha DUAS peças de adaptação — o <style> (topo oculto, palco fixo) E um <script> no rodapé
que escala o #device pra caber na tela (fit por proporção). Meu montador levou só o estilo.
Correção: redimensionador recuperado do histórico (d60e3bbd) e transplantado antes do </body>; reempacotado e
reinstalado. Prova: render 932×430 (proporção do iPhone) com painel inteiro, escalado e centrado (foto); app
relançado no aparelho via linha de comando com sucesso.
Lição: adaptação de tela costuma ser estilo + script em PARES — ao transplantar, procurar as DUAS metades
(grep pelos comentários/âncoras no arquivo antigo inteiro, não só no <head>).

## 2026-07-10 · CÓDIGO · coach-zoom-live.js · fatia deslizante chamou função removida na reescrita (idxMaisPerto)
Sintoma: mapa nasceu VAZIO nas fotos (md5 idêntico entre poses = nenhum evento pintou); console: ReferenceError
idxMaisPerto — a v2.1 removeu a função antiga e a fatia nova ainda a chamava. Import em node passou (sintaxe ok)
porque o erro é de EXECUÇÃO. Correção: função própria idxPistaMaisPerto + chamada trocada. Prova: cena voltou
(foto), fatia troca quando o carro viaja (path mudou em teste sintético). Lição: checagem de sintaxe não pega
referência morta — SEMPRE renderizar e olhar depois de reescrever módulo. (Nota: ?pose=N ignora o N — andaime
antigo congela sempre na 1ª entrada de curva; t da pista é epoch. Não corrigido — comportamento aprovado.)

## 2026-07-10 · CÓDIGO · miolo v2 · 3 defeitos graves achados pela AUDITORIA EXTERNA (pedida pelo Flávio) e corrigidos
Sintomas: (1) coach-miolo.css MORTO na cascata — o `<link>` vinha ANTES do `<style>` interno do painel, que redeclara
os mesmos seletores → freada 180px desenhava POR CIMA do vidro; (2) `lerpAng` com wrap quebrado + transform em `matrix()`
interpolada → chicotada de ~100° no mapa 1×/volta a partir da 2ª; (3) portais do fixture ANTIGO ≠ portais do painel
(40/60 m) → bolinha do ghost nascia 30-340 m atrás e o acumulado tinha viés de −20/−30 s por volta (verde eterno = mentira).
Correções: link movido para DEPOIS do estilo interno; wrap normalizado + transform por funções explícitas
(translate/rotate/scale); âncora ESPACIAL do relógio do ghost (ponto mais próximo na entrada) + portão de ~40 m
(sem cobertura → ghost se esconde) + acumulado só com os dois portais projetados interiores e próximos.
Prova: medidas reais pós-fix (delta fim=321 < vidro 347; freada 820→925 < bolinhas 936; fonte 118px valendo);
teste sintético de 2 voltas em círculo = 0 saltos de giro >90°; foto renderizada confere o heading-up.
Lição: (a) `<link>` só vence se vier DEPOIS do `<style>` interno; (b) nunca animar rotação por matrix() interpolada;
(c) dado com portais diferentes não se compara sem projetar nos MESMOS portais.

## 2026-07-10 · CÓDIGO · coach-zoom-live.js (miolo v2) · PONTOS_DESENHO é lista de PARES [x,y], não objetos {x,y}
Sintoma: zoom central nascia vazio (0 camadas); console: TypeError toFixed em pol()→armarCena — assumi que
PONTOS_DESENHO (pista-oficial-brasilia.js:29) tinha objetos {x,y} como o retorno de geoParaDesenho. Real: pares [x,y].
Correção: normalização única na entrada (`const PISTA = PONTOS_DESENHO.map(...)`) e usos trocados para PISTA.
Prova: recarga ?pose=30 → svg com 5 camadas, ghost tracejado, rótulo "CURVA 2 · GHOST"; foto em Chrome descartável
confirma o desenho. Lição: um módulo pode exportar DOIS formatos de ponto — conferir o shape LITERAL do export
antes de consumir (comentário/spec do vizinho não é prova).

## 2026-07-10 · CÓDIGO · CONSTRUTORA TELA M2 · render do coach precisou casar com o formato REAL do pacote (não o do andaime)
Sintoma: ao trocar o ANDAIME pelo pacote REAL do CÉREBRO (`construcao/pacote-exemplo.json`), 3 detalhes do meu render (feitos p/ o andaime) não batiam:
(1) a linha de ação real vem com ESPAÇOS (`"carregue mais   1,0 s"`), meu split era só por tabulação → o ganho não separava;
(2) o `viewBox` real vem CRU (bbox+margem, ~8:1 no "S"), meu encaixe ao slot estava no GERADOR do andaime, não na tela → recorte real ficaria letterbox fino;
(3) o pacote real não manda `velocidadeNaLinha`/`destaqueSubFracao` → velocidade sumia e a banda do sub não desenhava.
Correção (só no `coach-card.js`, TELA — o dado é fonte única, não toquei): `separarAcao()` robusto (tab OU 2+ espaços OU ganho no fim); `ajustarViewBoxAoSlot()` movido p/ a tela (expande simétrico até 394/238, sem distorcer); velocidade = padrão da tela e banda com fração default 0,3–0,7. Linha do silêncio renderizada COMO VEM (`coach.linha.texto`) — nada hardcoded.
Prova (navegador, pose=30 + DOM): verbo="carregue mais" / ganho="1,0 s"; viewBox final 1,66:1; oportunidade cede números (opacity 0), silêncio não (opacity 1); só âmbar. Smokes cockpit + arquitetura verdes; `cockpit.css` 0 mudanças. Bloco M2 na caixa do Fable.
Lição: render feito contra o ANDAIME precisa ser reconferido contra o formato REAL do pacote (separador de texto, viewBox cru, flags ausentes) — o que casa no mock pode não casar no dado do cérebro.

## 2026-07-10 · CÓDIGO · cerebro-coach-stint.js · linha do silêncio sem a contagem de voltas (nota cosmética do Fable no M2)
Sintoma: no ramo 'silencio' coletando-dados, a linha pré-computada saía "Juntando dado" — a tabela J1 §2.5 prevê
"Juntando dado — 2 voltas" (com a contagem, que status.voltasObservadas já carrega). Também o N1 saía "\"S\"" em vez
de "Curva \"S\"" (nomeCurto agressivo demais).
Correção: linhaSilencio passou a receber o status e concatenar "— N volta(s)"; nomeCurto mantém "Curva" p/ numeradas
e a "S", encurta as nomeadas (Bruxa/Junção/…). Prova: node tests/node-smoke-coach-stint.mjs → 11 ok / 0 fail (CS-04
checa "Juntando dado — 2 voltas"; CS-01 N1 "Curva \"S\" · 1,0 s"); pacote-exemplo.json republicado.
Lição: texto pré-computado que a tabela da entrega especifica deve sair COMPLETO da origem (o dado já tem a contagem).

## 2026-07-10 · CÓDIGO · cerebro-coach-stint.js · p25 filtrava gap<=0,05 ANTES do quantil → Vitória bimodal elegia falso
Sintoma: no acumulador do coach, eu calculava o ganhoVoltaS (quantil p25) só sobre as voltas com gap>0,05.
A Vitória (bimodal: voltas [~0,005 · 1,008 · 1,009 · 0,004 · 1,003]) virava [1,003·1,008·1,009] → p25=1,003 →
elegia como oportunidade, quando o conservador (decisão 9, = J5 C4) manda silenciar (o piloto às vezes IGUALA a ref).
Correção: p25 passou a ser sobre TODAS as voltas voadoras com gap negativo/zero contando 0 (janela-2 §3.3/§3.5/§3.6);
o filtro de piso ficou só pra hitRate/recorrência. Vitória → p25≈0,005 < piso 0,10 → silêncio. Prova: teste CS-06 verde
(Vitória não elege) e CS-01 mantém Curva "S" 0,996 (5/5) — node tests/node-smoke-coach-stint.mjs → 11 ok / 0 fail.
Lição: quantil conservador é sobre a distribuição INTEIRA; filtrar os "bons" antes do quantil inverte o conservador.

## 2026-07-10 · CÓDIGO · cerebro-painel.js:167 · ligar o coach sem quebrar o comportamento atual
Sintoma/risco: ligar o campo `coach` (hoje `const coach = null`) podia quebrar chamadores que não têm o acumulador.
Correção: acumulador de stint é OPCIONAL via `opts.coachStint`; sem ele, `coach` continua null e em `_pendentes`
(idêntico a hoje) — adicionei também `onDeltaCoach` (no-op sem acumulador). v0 `cerebro-coach.js` INTOCADA (git diff vazio).
Prova: cerebro-painel.smoke.mjs → TUDO VERDE ("coach/preditivo ainda pendentes (honesto)"); smoke:arquitetura 28/0.
Lição: ligar campo novo num módulo compartilhado = dependência OPCIONAL com default = comportamento atual; nunca obrigatória.

## 2026-07-10 · CÓDIGO · PASSO 0 do Coach — freada FORA do segmento é do PRODUTO (linhas vivas 0029), não só do fixture
Sintoma: a J5 achou "freada fora do trecho em 4/8 curvas" medindo no fixture `passagens-bubi-brasilia.v1.json` e deixou aberto
se era só do fixture ou do produto. Investiguei (Construtora CÉREBRO, passo 0): (B) rodei o `TrechoDetector` REAL com as linhas
VIVAS (migration 0029 v2, janela apex±30m) sobre o traço cru `volta-real-gps-23-05-rodando.json` 1Hz → a freada cai FORA do
segmento nas curvas rápidas (`freada-iniciou` nunca dispara em Curva01/Junção/Placar/Vitória; Curva 2 freou 68km/h ANTES da
entrada e 0 DEPOIS). (A) o fixture usa segmentação ANTIGA (5/8 passagens a 60-220m do ápice 0029; tempo_trecho 8-21s ≫ 60m),
só rotulada com os IDs canônicos. Veredito: MISTO com componente de registro no PRODUTO → portão do passo 0 acionado, PAREI.
Correção: NÃO alterei nada (produção/produto protegidos); laudo + provas em `coach-ia-sala/construcao/passo0/`, bloco M1 na
caixa do Fable, decisão escalada (recomendo seguir os passos 1-3 no caminho honesto `subTrecho:null`). Sistema não quebra.
Prova (real): `RESULTADO-passo0-detector-linhas-vivas.txt` + `RESULTADO-passo0-fixture-vs-0029.txt` (2026-07-10T13:40Z).
Lição: "achado medido no fixture" ≠ "defeito do fixture" — rodar o detector real com as linhas VIVAS sobre o traço cru
separa produto de dado de teste; e ID de segmento igual ≠ mesma geometria (o fixture reusa IDs de segmentação antiga).

## 2026-07-10 · CÓDIGO · validação no navegador: replay com requestAnimationFrame CONGELA em aba de 2º plano (parecia "não roda")
Sintoma (CONSTRUTORA TELA, M1): abri `cockpit-volta-real.html` ao vivo via automação do Chrome e o replay não avançava (tempo 00:00,
hVel 0, 0 eventos de curva) — quase concluí "o replay quebrou / meu driver não engatou". Real: `document.visibilityState==='hidden'` na
aba automatizada → o Chrome congela o `requestAnimationFrame`, então o loop `frame()` não roda (o `?pose=` funciona porque é SÍNCRONO, sem rAF).
Correção: validei os estados no modo `?pose=SEG` (render síncrono) e a lógica ao vivo disparando os eventos reais do portão
(`device.dispatchEvent('coach:volta-fim'|'coach:curva')`) + conferindo `data-coach`/opacity por `getComputedStyle`; a captura final pegou o
replay já rodando e provou os números cedendo/voltando. Prova: screenshots dos 6 estados + crítico; `data-coach` oculto→oportunidade→oculto.
Lição: "tempo 00:00 / rAF parado" em aba automatizada ≠ "código quebrado" — checar `visibilityState` antes; validar por `?pose=` + disparo de eventos.

## 2026-07-08 · CÓDIGO · entrega J2 (janela-2.md) · confiança ambígua + fallback que nunca pontuava (QA da J5, CORRIGIR do Fable)
Sintoma: (F2) os 2 exemplos do §4.3 usavam janelas de contagem DIFERENTES pro fAmostras (um contava amostras agregadas do
stint, outro por volta) → ou a manchete "S" nunca elegia, ou o Placar elegia. (F3a) o fallback de curva inteira (§5.4)
usava fAmostras de um SUB (≈0 em curva curta) → score = ganho×0 → nunca elegia (curvas curtas ficavam órfãs, o oposto do fim dele).
Correção: F2 — fixei a janela em AGREGADA no stint e reescrevi os 2 exemplos na mesma régua. F3a — régua própria pro fallback
(fAmostras sobre os pontos da CURVA inteira). F3b — deixei os 2 ramos (p25×mediana) especificados + decisão pro Flávio.
F8 — marquei [fixture]/[ilustrativo]. F1 — §7.2 novo (investigação de limites de segmento com a J4).
Prova (fixture, node): pontos agregados/voadoras por curva — "S"=37, Placar=23, Vitória=28, Curva 2=96; Placar ~0,9 pt/sub/volta
(por isso não elege no sub). Método central inalterado — J5 reproduziu out-laps 76/77 s e "S" quantil-baixo 0,996 s. 2º PRONTO no canal.
Lição: fórmula com "amostras" precisa dizer QUAL janela conta (volta vs stint); e todo gate multiplicativo (×0) tem que ter régua que não zere quem ele deveria salvar.

## 2026-07-08 · CONDUTA · `grep --include="*.js"` falhou silencioso no zsh e quase descartei arquivo REAL
Sintoma: rodei `grep -rInE "..." --include=*.js` (sem aspas) no zsh e veio "(eval): no matches found: --include=*.js" — o comando
nem buscou. Ia registrar `web/.../oportunidade-trecho.js` como "inexistente / alucinação do subagente".
Real: o arquivo EXISTE em `web/cockpit/oportunidade-trecho.js` (v3 aprovado Flávio 09/06). A busca é que quebrou, não o arquivo.
Correção: reexecutei com `--include="*.js"` entre aspas; achei o arquivo e conferi o conteúdo ANTES de citar (§6.3 da entrega J2).
Prova: `grep -rIn --include="*.js" "vminDosPontos|FECHA A CURVA|JANELA_PASSAGENS" .` retornou `web/cockpit/oportunidade-trecho.js`.
Lição: no zsh, glob de `--include` precisa de aspas; e "grep não achou" ≠ "não existe" — confirmar existência antes de afirmar ausência.

## 2026-07-08 · CÓDIGO · briefing do Coach de IA afirmava encaixe "vazio" — mas cerebro-coach.js tem v0 funcional
Sintoma: `.claude-exec/PROMPT-FABLE5-COACH-IA-STINT.md` §4.3 diz que `web/command-box/cerebro/cerebro-coach.js`
"devolve null / nunca montada". Real: o arquivo contém v0 funcional (`avaliarCoach`, seleção por km/h pro
Command Box); o que é null é o CAMPO `coach` em `cerebro-painel.js:167` (o cérebro nunca chama o módulo).
Risco: uma das 5 janelas do Coach de IA sobrescrever/apagar a v0 achando o arquivo vazio.
Correção: travado em `coach-ia-sala/PLANO-MESTRE.md` §2.5 + mandatos nas caixas (J4: preservar v0 e propor
convivência; J5: fiscalizar). Prova: `cat cerebro-coach.js` (v0 inteira) + `grep -n coach cerebro-painel.js`
(l.167 `const coach = null;`) em 2026-07-08. Lição: briefing datado não substitui conferência no código.

## 2026-07-05 · CONDUTA · incorporei versão INCOMPLETA na linha ativa (produção) — item 4 iria quebrado
Sintoma: na ida ao ar da Fase 2, empurrei minha branch LOCAL (`04bc72aa`, só com o revert do harness) pra
`sync/notebook-dia-de-pista-2026-06-23`, SEM os 3 commits de leitura da nuvem que o notebook já tinha
enviado em `origin/claude/fase2-ia-temperatura` (a683e1cb/6b1eb349/3e672de7). `MainWindow.LimitesCarro.cs`
ficou AUSENTE → o "ajuste por carro" cairia sempre no Default (item 4 morto silenciosamente). O notebook
pegou ANTES de rodar. Correção: cherry-pick dos 3 commits em cima de 04bc72aa → push avanço direto
`04bc72aa → 2a9788c8`; conferi `git cat-file -e origin/sync:...LimitesCarro.cs` = PRESENTE; domínio 411/411.
Lição: antes de empurrar pra produção, comparar a branch LOCAL com `origin/<branch>` (a linha pode ter
avançado pelo outro lado); conferir os ARQUIVOS-CHAVE presentes no destino, não só "fast-forward ok".

## 2026-07-05 · CONDUTA · harness temporário de preview foi parar num commit (auto-save)
Sintoma: pra fotografar a tela "Alertas" no simulador, modifiquei TEMPORARIAMENTE o entry point
(P1FastApp.swift) e o .task da SetupAvancadoView. O auto-save da IDE COMMITOU o harness sem eu pedir.
Correção: restaurei os 2 arquivos do backup + `git commit` de reversão; conferi `git show HEAD:...`
= 0 marcas de harness e a seção Alertas real intacta. Prova: harness no HEAD dos 2 arquivos = 0.
Lição: ao fazer harness/modificação temporária em projeto com auto-save, SEMPRE reverter E conferir
o HEAD (não só o working tree) antes de fechar — o auto-save pode ter versionado o temporário.

## 2026-07-05 · CÓDIGO · dotnet test dá "exit 0" mesmo sem rodar os testes
Sintoma: `dotnet test` do domínio retornou exit 0, mas NÃO rodou os testes — abortou com "You must install
or update .NET to run this application" (testhost é net8.0; neste iMac só há runtime .NET 10).
Correção: rodar com `DOTNET_ROLL_FORWARD=Major dotnet test ...` (roll-forward do net8 pro runtime 10). NÃO
alterei o .csproj (é compartilhado com o notebook). Prova: passou de "Anulada" pra 396/396 aprovados.
Lição: nunca confiar só no exit code do `dotnet test` — conferir a linha "Aprovado/Com falha" na saída.

## 2026-07-05 · CÓDIGO · AprendizadoTemperatura.cs · salto no padrão após pausa longa
Sintoma (achado na auto-auditoria): intervalo grande entre amostras (box, religada, buraco na captura) fazia
`dt` gigante → aprendizado dava um salto e podia erodir a máxima normal com temperatura de box frio →
alarme falso na volta seguinte. Correção: teto `DtMaxS=5s` no dt do aprendizado (configurável). Prova:
396/396 verdes (ATP_06 reescrito pra amostras reais em vez do atalho dt=300).

## 2026-07-08 · CONDUTA · Janela 1 quase trabalhou contra o objeto v0 provisório em vez do v1 REAL da J2
Sintoma: primeiro `ls -la entregas/` veio vazio; conclui que a J2 não tinha entregue e ia escrever a mensagem
contra o v0 provisório do Fable (PLANO-MESTRE §2.1) — que é menos rico que o objeto real.
Real: `entregas/janela-2.md` (objeto v1) e `janela-4.md` JÁ existiam; o `ls` inicial estava defasado. Só descobri
ao cruzar com `ultima-tarefa.md` (que citava entregas de J2/J4) e reconferir com `git status` + `find`.
Correção: li `entregas/janela-2.md §1` e escrevi a mensagem contra o objeto REAL v1 (subTrecho:null, tipoCurva,
apice, status, confianca), não o v0. Prova: `find . -name "janela-2.md"` achou o arquivo; entrega J1 cita campos v1.
Lição: entrega vazia num `ls` ≠ "não entregou" — cruzar com registro/git/find antes de assumir e antes de produzir contra formato provisório.

## 2026-07-08 · CÓDIGO · ápice-semente NÃO casa com as passagens do fixture (7/8 curvas) — ancorar o gráfico no traço
Sintoma (Janela 3): ia usar `apices-semente-brasilia.js` como âncora da bolinha/zoom do gráfico do coach.
Real: rodei `geoParaDesenho` no ápice-semente e no meio das passagens do fixture por curva — divergem 53–164 px
(BRUXA 95px, PLACAR 164px; só CURVA 2 bate, 7px). Mesmo conversor nos dois → registros diferentes (ou rótulo de curva).
Correção: gráfico ancora no `oportunidade.tracos` + `oportunidade.apice` (trecho-detector, objeto v1 da J2), NÃO no semente
(que o próprio arquivo diz "sai de cena quando a melhor passagem calcular o ápice físico"). Sinalizado à J2/J4 (janela-3.md §5).
Prova: `scratchpad/prova-zoom.mjs` (bbox/viewBox reais da Bruxa) + `scratchpad/prova2.mjs` (tabela de divergência por curva), 2026-07-08.
Lição: dois arquivos "da mesma pista" não estão no mesmo registro por default — cruzar geometria antes de usar como âncora.

## 2026-07-08 · CONDUTA · Janela 4 formalizou o pacote contra o v0 do PLANO-MESTRE em vez do v1 REAL da J2
Sintoma: entrega janela-4.md (1ª passada, 19:34Z) montou o pacote coach sobre §2.3/§2.1 do PLANO-MESTRE (v0 provisório),
sem o objeto-companheiro `status` nem o `tempoAtualS` — quando `entregas/janela-2.md` (v1) já estava publicado (19:10Z).
Real: o Fable pegou na auditoria (SEGUIR + item 1) e mandou absorver o v1. Mesmo erro que o registro já avisava (J1).
Correção: li `entregas/janela-2.md §1`, dei casa ao `status` num envelope `coach` discriminado por `tipo` (§2) e coloquei
`tempoAtualS` aditivo como passo 1 da Fase 1 (§5). Prova no código: DeltaResultado C# tem TempoAtualS (DeltaCoach.cs:31);
calcularDelta JS não (delta-calculator.js:168-174). 2º bloco PRONTO no canal (20:01Z).
Lição: ANTES de formalizar contrato entre janelas, ler as `entregas/janela-*.md` publicadas — nunca só o v0 do PLANO-MESTRE.

## 2026-07-08 · CONDUTA · Janela 4 (2ª rodada) — faltou absorver as formas de J1/J3 já publicadas
Sintoma: 2ª passada absorveu só o v1 da J2; blocos do Fable 19:48Z+/20:08Z (formas da J1: mensagem pré-computada +
timing.nivel/podeMostrar; e GraficoSpec v1 da J3) só foram vistos depois, na leitura completa da caixa.
Causa: reagi ao veredito antes de reler a caixa inteira de cima a baixo (havia blocos novos empilhados).
Correção: reli do-fable.md inteiro; absorvi mensagem pré-computada (nota de serialização: só strings viajam, não a
função render), timing.nivel/podeMostrar, GraficoSpec v1 + porte geoParaDesenho (Fase 2), e a reconciliação do silêncio
(dado=coach.status J2 / texto=tabela J1 §2.5). Prova: entrega §2 reescrita; pista tempoAtualS conferida (mensagens-pedagogicas.js:206).
Lição: ao receber "aplique TODOS os blocos", ler a caixa inteira ANTES de editar — não parar no primeiro veredito.

## 2026-07-08 · CÓDIGO · correção ao registro: divergência ápice-semente é 4/8 (não 7/8) — método da medição importava
Sintoma (Janela 5, QA do Fable): a entrada de 2026-07-08 acima ("7/8 curvas divergem 53-164 px") superestimava.
Real: medindo a distância MÍNIMA do semente a QUALQUER ponto das passagens da curva (em metros, fórmula do produto),
divergem 4/8: BRUXA 70,4 m · PLACAR 235,0 m · "S" 99,9 m · VITÓRIA 82,4 m. CASAM: CURVA 01 3,2 m · RETA OPOSTA 2,5 m ·
JUNÇÃO 5,2 m · CURVA 2 4,0 m (promessa do próprio arquivo: ≤~10 m). O método anterior comparava com o ponto-do-MEIO
da passagem — mede "ápice no meio do segmento?", não "ápice na linha?". A decisão prática (ancorar gráfico em tracos/apice,
não no semente) fica DE PÉ. Prova: coach-ia-sala/provas-j5/analise-j5.mjs (§3) + RESULTADO-analise-j5.txt, 2026-07-08.
Lição: "distância ao ponto-do-meio" ≠ "distância à linha" — medir contra a linha toda antes de declarar divergência.

## 2026-07-08 · CÓDIGO · fixture: em 4/8 curvas a FREADA não está dentro do próprio segmento (achado F1 da J5)
Sintoma: cenário "freada da Bruxa" (briefing e entregas J1/J3) não sai do dado — pontos da Bruxa começam a 116-119 km/h
SÓ ACELERANDO (vmin no índice 0); Vitória idem (88→101); Reta Oposta e Junção TERMINAM no ponto lento; Placar sem ponto lento.
Consequência: sub 'freio' inatribuível nessas curvas com este registro (a freada da Bruxa mora no fim do segmento da Junção).
Rodado o motor real (calcularDelta) na Bruxa: gap relógio 0,485 s, integração 0,025 s (5%) → caminho comum = subTrecho:null.
NÃO VERIFICADO se as linhas ao vivo do trecho-detector têm o mesmo registro do fixture — investigação despachada a J2/J4 via Fable.
Prova: coach-ia-sala/provas-j5/prova-motor-bruxa.mjs + RESULTADO-*.txt + tabela de perfis em entregas/janela-5.md §3.

## 2026-07-08 · CONDUTA · Janela 1: exemplos usavam número/sub não derivados do fixture sem marcar como ilustrativos
Sintoma: QA da J5 (F8) apontou que os números dos Exemplos B/C/D (0,18/0,14/0,30) e o `subTrecho:'pace'` do Exemplo A
não saem do fixture, e o Exemplo A afirmava "saída" quando a 1 Hz o honesto é `subTrecho:null` (curva inteira).
Erro: apresentar número ilustrativo com aparência de medição; e apontar sub-trecho fino que o dado de 1 Hz não sustenta.
Correção: marquei B/C/D como FORMATO ILUSTRATIVO, corrigi o Exemplo A para `subTrecho:null` (mensagem de curva inteira),
apontei os cenários C1-C5 da J5 como os oficiais reproduzíveis, e escrevi o achado central (1 Hz → `null` é o dia a dia da Fase 1).
Verificação: conferido contra `entregas/janela-5.md` (C1 0,99 s; C2 Bruxa 0,485 s motor rodado; C4 SF; F8) — números da J5 saíram de script executado. Entrega J1 §4 atualizada.

## 2026-07-08 · CONDUTA/CÓDIGO · Janela 4 — plano de teste pressupunha pontos já anotados (QA da J5 pegou)
Sintoma: o plano de teste da Fase 1 pressupunha DeltaResultado já com fracao/sub, mas o fixture tem pontos crus
{lat,lng,kmh,t} e o anotador vivo (coletor+trecho-detector) não roda no replay — teste de paridade não fecharia.
Além disso: J5 achou que 4/8 curvas têm a freada FORA do trecho nomeado (limites tortos no fixture 23-24/05).
Correção: nomeei o anotador do teste (pontoCanonico p/ fracao + marcos do trecho-detector p/ sub; onde não cai no
segmento → subTrecho:null honesto) e criei PASSO 0 (conferir linhas do trecho-detector vs fixture antes de construir).
F6: Fase 1 passou a embarcar N1+N2. Prova: pontoCanonico existe (delta-calculator.js:188); trecho-detector.js existe; J5 §3.
Lição: plano de teste precisa nomear QUEM anota o dado cru — replay não herda o anotador vivo de graça.

---
### 2026-07-10 — [CONDUTA/OPERACAO] Semeadura autorizada de envelope plano_stint em PRODUCAO
Area: banco producao Supabase, tabela envelopes_seguranca_stint (Bubi 641a81e7...).
Tags: producao, plano_stint, canal claude-comms, notebook.
Situacao: notebook (Fable 5) pediu pelo canal um envelope de HOJE com plano_stint pra validar a barra contra banco real.
Acao: Flavio autorizou com "MIGRAR PARA PRODUCAO"; inseri 1 envelope espelhando o ultimo real, plano voltas=10/box na 4a. id c156a199-099a-4e69-878d-c3e027ca1bd4.
Verificacao: FEITA — consulta do app (created_at.desc limit 1) devolve o registro como row[0]; created_at 2026-07-10 (hoje SP) passa a trava de validade. Respondi o notebook pelo canal (commit 7ae75e54). Validacao final da barra na tela e com o notebook.

### 2026-07-11 — [CONDUTA/DECISAO] Registro de teste c156a199 mantido (Flavio escolheu deixar)
Area: banco producao, envelopes_seguranca_stint (Bubi).
Tags: producao, plano_stint, decisao-flavio, painel-perguntar.
Situacao: apos validar, notebook pediu remover o envelope de teste; DELETE com anon retornou 0 (policy bloqueia delete; sem service_role no projeto).
Acao: painel de decisao (p1fast-limpar-teste-1038) -> Flavio escolheu opcao A: DEIXAR. Registro auto-expira (aprovado 10/07 vs hoje 11/07 -> painel nao arma). Avisei notebook (commit no canal).
Verificacao: FEITA — simulacao da regra de validade (SP) prova que o painel nao arma o plano de ontem; consulta confirma que a linha nao afeta a tela do piloto.

### Historico decisao

## 2026-07-11 — CÓDIGO — cockpit-app.html (app iOS) — tela do cockpit deslocada/cortada no iPhone com Zoom da Tela
- **Tags:** app-ios, viewport, zoom-da-tela, wkwebview, redimensionador
- **Situação:** no iPhone real do Flávio o painel aparecia ~2× grande, deslocado com faixa azul-marinho e bordas cortadas; nos simuladores comuns ficava perfeito.
- **Erro:** a página declarava janela de largura FIXA `width=956` no meta viewport. Com o Zoom da Tela do iPhone ativado (tela lógica 375×812 → janela do painel 720×283), o WebKit cria uma folha interna de 956 e exibe só o canto superior esquerdo; o palco centrava o painel na folha grande → deslocado e cortado. Segundo defeito em cadeia: ao trocar para `device-width`, o palco flexível ESPREMEU o painel de 956 para 720 (flex-shrink), sumindo a coluna de sensores.
- **Causa:** meta viewport herdado da tela do notebook (956 fixo) + painel sem tamanho pinado contra encolhimento do palco flexível.
- **Correção:** (1) meta viewport → `width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover`; (2) `#device { flex:none; width:956px; height:440px; }` no bloco de adaptação — só o redimensionador (scale) ajusta ao aparelho.
- **Verificação:** CORRIGIDO COM PROVA — defeito reproduzido em simulador 375×812 (iPhone 11 Pro, iOS 26.4) criado só pra isso; instrumentação temporária estampou os números reais (aparelho: win 720×283, s=0,64); após correção, capturas nos DOIS simuladores (375×812 s=0,64 e 16 Pro Max s=0,79) mostram painel íntegro, centrado, nada cortado; versão limpa (sem depuração) revalidada e instalada no iPhone físico 16 Pro Max.
- **Lição:** tela embutida em app NUNCA declara largura fixa no viewport — sempre `device-width` + elemento de projeto pinado + scale. E: geometria de aparelho com Zoom da Tela (375×812) é reproduzível em simulador de iPhone 11 Pro — não depender de foto do Flávio pra iterar.
  - **Adendo 12h15:** ajuste fino pedido pelo Flávio ("explorar a tela toda"): folga simétrica do painel no app 46→18 pontos (`CockpitPilotoView.swift`, `cockpitFolga`). Painel ~20% maior no aparelho com Zoom da Tela e ~16% maior sem zoom. Validado com capturas nos 2 simuladores (375×812 e 16 Pro Max): nada cortado, quinas e ilha não invadem conteúdo útil. Instalado no iPhone físico.

## 2026-07-11 — CÓDIGO — AssistirView.swift — erro técnico cru na tela do espectador
- **Tags:** app-ios, assistir, video, mensagem-de-erro, padrao-visual
- **Situação:** sem transmissão, a tela ASSISTIR AO VIVO mostrava "FALHOU" vermelho + despejo técnico ("MediasoupManagerError(CreateSendTransportFailed...)").
- **Erro:** o texto do erro interno ia direto pra tela do usuário; vermelho usado pra estado não-crítico (fura o padrão: vermelho só crítico).
- **Causa:** o estado `.falhou` renderizava `error.localizedDescription` cru; selo colorido pelo estado da conexão, não pela existência de vídeo.
- **Correção:** aviso único e elegante "Sem transmissão no momento" (ícone de traço + frase calma) pra QUALQUER estado sem vídeo; selo neutro "SEM TRANSMISSÃO" (cinza), "AO VIVO" verde só com vídeo chegando; detalhe técnico vai pro log interno (os.Logger "P1ASSISTIR"); nova tentativa silenciosa a cada 20s — quando houver transmissão, o vídeo entra sozinho.
- **Verificação:** CORRIGIDO COM PROVA — captura no simulador 16 Pro Max (via novo atalho de bancada `--p1-login-dev` + `--p1-assistir`): aviso elegante no ar, zero texto técnico. Instalado no iPhone físico.

## 2026-07-11 — CÓDIGO — coach-zoom-live.js (2 cópias) — carrinho com esterço → bolinha verde limão
- **Tags:** cockpit, zoom-central, carrinho, ordem-flavio
- **Situação:** o carrinho do zoom central inclinava errado nas curvas (esterço por curvatura nunca ficou premium).
- **Correção (ordem do Flávio 11/07):** carrinho e todo o código de esterço REMOVIDOS; no lugar, bolinha verde limão fixa (oklch 88% 0.25 130, r=5 + halo) — simétrica, sem rotação, sem problema de inclinação. Rastro continua com a cor de desempenho (verde/âmbar); bolinha do ghost segue azul. Aplicado na linha oficial (web/cockpit) E na cópia embutida do app.
- **Verificação:** CORRIGIDO COM PROVA — render real do painel web (?pose=30, Chrome sem janela) + captura do app no simulador 375×812: bolinha limão + rastro âmbar + ghost azul, sem carrinho. Sintaxe validada por import Node. Instalado no iPhone físico.
- **Nota de bancada:** criado atalho DEV `--p1-login-dev` (só versão de desenvolvimento) que aperta sozinho o botão "Entrar como Flávio (dev)" — destrava validação automatizada de telas logadas no simulador.
  - **Adendo 13h25:** mesmo tratamento aplicado à tela de TESTE AO VIVO (espelhamento do notebook, `TesteAoVivoView.swift`): aviso "Sem transmissão no momento", selo neutro, erro técnico só no log interno (P1TESTEAOVIVO), retentativa silenciosa 20s. Prova: captura no simulador 16 Pro Max via `--p1-login-dev --p1-teste-aovivo`. Instalado no iPhone físico.
  - **Adendo 13h40 (OrientationGate.swift):** régua do giro ajustada por ordem do Flávio — o cockpit ativa ao cruzar 50% do giro (45°, antes 58°=64%) e desativa voltando abaixo de ~32% (29°, antes 42°); janela superior espelhada (135°/151°). Empacotamento OK e instalado no iPhone físico. Comportamento físico do giro: NÃO VERIFICADO por mim (exige girar o aparelho na mão) — aguardando teste do Flávio.
  - **Adendo 13h55 (OrientationGate.swift):** ordem do Flávio — cockpit só ativa em giro LATERAL (esquerda/direita). Causa do disparo "para a frente": ao deitar o aparelho (tela pro teto), a gravidade sai do plano da tela e o ângulo vira ruído, que parecia giro lateral. Trava: se a componente no plano da tela cai abaixo de 0,5 (aparelho mais de ~60° deitado), o estado CONGELA (nem abre, nem fecha); a régua de 50% do giro (45°/29°) segue valendo dentro do plano. Empacotado e instalado no iPhone físico. Giro físico: NÃO VERIFICADO por mim (exige o aparelho na mão) — aguardando teste do Flávio.

## 2026-07-11 · CÓDIGO · HeroEventoCard.swift (J1 Home Dia de Pista) · `.background(View)` não conforma ShapeStyle
Sintoma: `.background(fundoHero)` com uma View → erro "Type ... cannot conform to 'ShapeStyle' / Generic parameter 'S'
could not be inferred". No SwiftUI moderno `.background(_:)` de 1 argumento espera ShapeStyle; View vai em
`.background { ... }` (closure) ou `.background(alignment:content:)`. Correção: trocado para `.background { fundoHero }`.
Prova: xcodebuild alvo p1fast-ios no simulador P1-Zoom375 = BUILD SUCCEEDED (com os 4 #Preview) + 2 fotos dos 4 estados.
Lição: para as janelas SwiftUI — passar View a `.background`/`.overlay` é SEMPRE via closure; e os diagnósticos
"Color has no member accent" do editor são falso-positivo de análise isolada (sem contexto do alvo) — a verdade é o build.

## 2026-07-11 · CONDUTA · andaime de captura (J3) + auto-save do repositório — verifiquei o HEAD, não só o working tree
- Tags: worktree, auto-save, andaime, screenshot, home-dia-de-pista
- Situação: pra fotografar CarroRowCompacta/NumerosRodape no simulador (fronteira dura = só meus 2 arquivos), pendurei um branch TEMPORÁRIO `--p1-j3-preview` + `J3PreviewHostTEMP` no ContentView.swift (arquivo de outra janela).
- Risco (armadilha já registrada 2026-07-05): o hook de auto-save deste repo commita sozinho; podia versionar o andaime no ContentView. E de fato o auto-save commitou o CarroRowCompacta.swift (commit f8d6c356) enquanto eu trabalhava.
- Correção/conduta: revertí o ContentView com `git checkout` e CONFERI O HEAD (`git show HEAD:…ContentView.swift | grep -c` = 0) + `git log 68813c12..HEAD -- ContentView.swift` vazio → andaime nunca entrou em commit. Entrega final = só os 2 componentes (+ pbxproj regenerado).
- Verificação: CORRIGIDO COM PROVA — HEAD limpo do andaime; foto prova os componentes; build verde.
- Lição: em repo com auto-save, andaime temporário em arquivo alheio SEMPRE reverter E conferir o HEAD e o log da branch (não só o working tree), porque o auto-save pode ter versionado no meio.

## 2026-10-09 · CÓDIGO · prova do leitor FT450 (Queda_na_serial) exigia a 2ª amostra já com o dado novo — a serial entrega em pedaços
- Tags: ft450, fueltech, Ft450CanLiveReaderTests, InMemoryFtCanByteChannel, teste-de-tempo
- Sintoma: `Queda_na_serial_religa_sozinho_e_continua_entregando` vermelho: esperava RPM 3500 na 2ª amostra, veio 3000. Causa: a amostra é "o último valor de cada campo"; o canal-fake entrega o ciclo em pedaços de 64 bytes e, com emissão a cada 1 ms no teste, sai uma amostra entre o 2º e o 3º quadro, ainda com o RPM antigo. Segunda falha escondida atrás da 1ª: `OpenCount` do canal-fake conta só aberturas que deram certo (a tentativa que falhou não entra), e a prova esperava 3.
- Correção: a prova espera o DADO NOVO chegar (cancela quando `s.Rpm == 3500`; confere `amostras[0]` = 3000 e `amostras[^1]` = 3500); canal-fake ganhou `OpenAttempts` (tentativas, inclusive as que falharam) ao lado de `OpenCount`. Leitor NÃO mudou (no carro: 100 ms entre amostras, central a 100 Hz).
- Verificação: CORRIGIDO COM PROVA — `dotnet test --filter Ft450CanLiveReaderTests` 7/7; bateria `P1Fast.Cockpit.Domain.Tests` 451/452 (a 1 = PAN_04, pré-existente de junho).
- Lição: prova de leitor em tempo real com canal fragmentado assere o ESTADO FINAL (o dado novo chegou), não a posição da amostra; e contador de "aberturas" do fake precisa dizer se conta tentativas ou sucessos.

## 2026-10-09 · CONDUTA · `cd` no início do comando não valeu e o `mkdir -p`/`cp` caíram em `windows/cockpit/docs/hardware/refs`
- Tags: worktree, caminho-relativo, cwd, git-add, cp
- Situação: o shell do harness já estava em `windows/cockpit` (cd de um comando anterior). O comando `cd <raiz-do-worktree> && mkdir -p docs/hardware/refs && cp …` criou a pasta DENTRO de `windows/cockpit/` (o `..` listado tinha só 3 entradas e eu não li o sinal). O `git add docs/hardware/refs/*.pdf` falhou com "did not match any files" e o commit não saiu.
- Correção: PDFs movidos para `docs/hardware/refs/` na raiz; `windows/cockpit/docs/hardware/` (criada por mim, vazia) removida com `rmdir`; `git add` com caminhos ABSOLUTOS; commit eb4621845 contém os 2 PDFs no lugar certo.
- Verificação: CORRIGIDO COM PROVA — `git show --stat HEAD` lista `docs/hardware/refs/*.pdf`; `git status` limpo; `windows/cockpit/docs` segue só com o que já tinha (DIAGNOSTICO_LOGO_EXE.md).
- Lição: em worktree, TODO comando que escreve usa caminho absoluto (ou `$W/...`), e um `ls` cujo `..` tem 3 entradas numa pasta que devia ter 6 é sinal de pasta errada — ler antes de seguir.

## 2026-10-09 · CÓDIGO · alerta BATERIA falso com a FT450 (bateria sem dado chegava como 0 V)
- Tags: ft450, bateria, AlertasCriticos, CapturaDiaDePista, LivePublisher, nuvem, alarme-falso
- Sintoma (achado no de-para, por leitura): `FtcanDecoder.Snapshot` põe `BatteryV = 0` quando a central não publica 0x0009 (só vem com "Enviar dados de tempo real"); `AlertaDeSample` passava 0 adiante e `AlertasCriticos.cs:197` alarmava BATERIA com rpm ≥ 3000 ou TPS ≥ 15 %; `StripSample` publicava 0 e `web/cockpit/alertas-criticos.js:139` alarmava nas telas da nuvem.
- Correção: 0 V = sem dado (null) em `CapturaDiaDePista.AlertaDeSample` e em `LivePublisher.StripSample` (0 V com motor rodando é fisicamente impossível; vale para a Injepro também). Commit 99af8f7d1.
- Verificação: CORRIGIDO COM PROVA — PONTE_04 (CapturaDiaDePistaTests) e Bateria_zero_vai_para_a_nuvem (LivePublisherTests); bateria 453/454 (a 1 = PAN_04, pré-existente).
- Lição: trocar a fonte de um campo obrigatório (double, nunca nulo) por uma fonte opcional exige rever TODO consumidor que trata "0" como medida; o de-para campo a campo tinha que ter sido feito junto com o leitor, não depois.

## 2026-10-09 · CÓDIGO · SPEC da FT450 dizia "não precisa de terra extra" na ligação da CAN
- Arquivo: docs/hardware/FT450_FTCAN_SPEC.md (seção 2) — Tags: ft450, fueltech, can, gnd, terminador, auditoria-contraponto
- Erro: a especificação mandava ligar só CAN H/CAN L e dizia que o terra vinha pela USB do notebook; e a regra do terminador não previa rede já terminada (3º terminador derruba a rede).
- Causa: escrevi a ligação pelo manual da FuelTech (que só fala do terminador) sem ler o guia do fabricante do adaptador.
- Correção: terra obrigatório ("You must connect ground", canable.io) + medir CAN H/CAN L antes de ligar a chave de terminação (120/60/aberto). Commit 89457f937.
- Verificação: CORRIGIDO COM PROVA DOCUMENTAL (fonte citada na SPEC); a prova física só na bancada.
- Lição: ligação física se escreve com as DUAS pontas (central E adaptador); auditor de contraponto achou em 15 min o que eu não vi.

## 2026-10-09 · CÓDIGO · Leitor slcan esperava ACK que o firmware do CANable nunca manda
- Arquivo: windows/cockpit/P1Fast.Cockpit.Domain/Ft450CanLiveReader.cs (+ Ft450CanLiveReaderTests.cs) — Tags: ft450, slcan, canable, ack, bel, handshake
- Erro: ReplyTimeoutMs = 500 ms por comando esperando "\r" ok; o canal-fake respondia "\r" a tudo — modelava um adaptador que não é o escolhido (canable-fw/canable2-fw: "does not provide any ACK/NACK feedback for serial commands"). Efeito: 2 s perdidos a cada abertura/religação e prova que não cobria o hardware real.
- Correção: silêncio = ok (120 ms), só BEL recusa, log "adaptador não respondeu — normal no CANable"; canal-fake com modo Mudo; prova Adaptador_mudo_como_o_CANable_abre_e_entrega_sem_esperar_ack. Commit 89457f937.
- Verificação: CORRIGIDO COM PROVA — Ft450CanLiveReaderTests 8/8; Domain.Tests 454/455 (a 1 = PAN_04, de junho).
- Lição: prova com canal-fake tem de imitar o firmware REAL do hardware escolhido (ler o README do firmware antes de escrever o fake).

## 2026-10-27 · CONDUTA · Versão do GPS montada sobre a base errada (notebook perderia 74 commits)
- Arquivo: windows/cockpit/P1Fast.Cockpit.UI/RaceBoxBleReader.cs, MainWindow.Live.cs, Domain/RaceBoxUbxParser.cs — Tags: notebook, branch, base, etapa4, gps, rawhex
- Erro: a branch claude/gps-pacote-bruto-20261026 nasceu de fase2-ia-temperatura; o notebook roda claude/barra-voltas-etapa4 (74 commits que não estão lá). O checkout no notebook tirava conexões automáticas, pista, BOX e luz de marcha.
- Correção: nova branch claude/gps-pacote-bruto-etapa4-20261027 (6d7815d7c) = etapa4 + só o GPS; gps.cmd do notebook aponta para ela (o [OK] COMPILOU sumia: hipótese chcp DESMENTIDA pela 2ª rodada às 00:12; causa provável = auxiliares do MSBuild segurando o relatório → build em arquivo próprio + -nodeReuse:false, NÃO VERIFICADO em Windows).
- Verificação: CORRIGIDO COM PROVA no iMac — Domain.Tests 556/556; controle sem a linha do Extract reprova 2/3. Tela WinUI: NÃO VERIFICADO até o notebook compilar.
- Lição: antes de montar versão para o notebook, ler a branch que ELE está e partir dela.

## 2026-10-27 · CÓDIGO · Auto-save gravou o link node_modules da worktree no git
- Arquivo: node_modules (link simbólico em ~/Projetos/p1fast-worktrees/gps-base-g) — Tags: worktree, node_modules, symlink, auto-save, gitignore
- Erro: o .gitignore tem `node_modules/` (com barra) — isso só casa PASTA; o link simbólico passou e o auto-save das 09:21:29 o commitou (cc2af4b4c), junto com um arquivo meu.
- Correção: `node_modules` (sem barra) no info/exclude comum do repo; git rm --cached; auto-save absorvido no commit aa16dbb40 por reset --soft antes do push (nunca subiu).
- Verificação: CORRIGIDO COM PROVA — git check-ignore aponta info/exclude:8; commit aa16dbb40 sem node_modules (contagem 0 no índice).
- Lição: link node_modules em worktree = conferir `git check-ignore node_modules` na hora de criar; antes de commitar, olhar o que o auto-save já gravou (git log base..HEAD).

## 2026-10-27 · CONDUTA · dotnet test do Cockpit rodado sem DOTNET_ROLL_FORWARD=Major
- Arquivo: windows/cockpit/P1Fast.Cockpit.Domain.Tests — Tags: dotnet, net8, roll-forward, fila-pesada
- Erro: o Mac só tem .NET 10; sem a chave o testhost recusa ("You must install .NET 8.0.0") e a rodada sai "Anulada" com código 0 — 30 min de fila perdidos (item 9 do GPS).
- Correção: rodado de novo com `DOTNET_ROLL_FORWARD=Major` (comando da linha 12 da ficha gps-base-g). Verificação: CORRIGIDO COM PROVA — 2ª rodada Aprovado 605/605 (scratchpad 8f32af40…/dotnet-item9b.txt).
- Lição: dotnet test neste Mac = sempre com DOTNET_ROLL_FORWARD=Major; espera de resultado procura também "Anulada".

## 2026-10-27 · CÓDIGO · quadro de curvas (estudo-mapa-tv-20261027/prototipo/comparativo.html) · barrinha da curva em andamento parada na 1ª volta
O que era: a barrinha mede o avanço contra o comprimento da curva, que só existia depois de uma passagem completa; na 1ª volta 5 de 7 curvas ficaram em 0% o tempo todo (entreguei como pronto sem testar a 1ª volta em tempo real).
Correção: sem passagem, comprimento ESTIMADO pelo cadastro (entrada → ápice → saída) e teto de 98% até cruzar a saída.
Prova: provar-ritmo3.mjs (1×, coleta a cada quadro): antes 5/7 curvas com 1 largura só (0%); depois 7/7 andando, ritmo cresce com a velocidade em 6/7.

## 2026-10-27 · CÓDIGO · quadro de curvas (estudo-mapa-tv-20261027/prototipo/quadro-curvas.js) · fronteira vermelho/amarelo balançando
O que era: a linha animava a largura (0,12 s) e o degradê usava a largura do meio da animação; a fronteira das cores andava até ~13 px a 4× (régua provar-trilha3.mjs: 3 de 71 leituras).
Correção: sem animação de largura (a linha já anda a cada quadro). Prova: provar-trilha3.mjs 0 de 78; provar-ritmo3.mjs igual a antes (7/7, 6/7).

## 2026-10-27 · CÓDIGO · página de comparação (prototipo/comparativo.html) · selo do mapa dizia "ao vivo" com a gravação
O que era: a gravação entra pelo caminho do canal (__tocarGps), a TV não marca __tvGps.dev e acende "ao vivo".
Correção: na página (sem tocar na TV), o selo do mapa vira "gravação" em cinza. Prova: provar-selo.mjs APROVADO 3/3; versão antiga REPROVADO 3/3 (controle).

## 2026-10-29 · CONDUTA · cockpit do notebook (TelaPrimeiraVersao / MainWindow.xaml) · escondi a tela inteira e instalei no carro
O que era: o pedido "só os dois deltas na tela... nesta primeira versão" era só o CENTRO (sem mensagem escrita); li como a tela toda e escondi sensores, barra de voltas, mapa, ápice, shift light e halo — instalado no notebook às 21:30 (b9dfd3cd). Ele reprovou na tela.
Correção: só os textos escritos saem (mensagem, status, borda e palavra do crítico); resto igual à f251c0be; números 40% maiores no centro das metades (ef7ac0dce). Lição: "só X na tela" → confirmar tela inteira × área antes de esconder peça. Prova: TelaPrimeiraVersaoTests 9/9 (659/659), controle do shift light escondido reprova.

## 2026-10-30 · CONDUTA · chamei o campo interno time_id de "equipe" no erro do Cadastrar carro do Bruno · #p1fast #carros #time_id #conceito-de-negocio
- **Erro:** traduzi a tabela interna `times` como "equipe"; o app não tem equipe (um carro, qualquer piloto escolhe e monta o stint).
- **Lição:** campo interno se explica pela consequência; diagnóstico parte da regra dele (piloto escolhe o carro que já existe). NÃO VERIFICADO ainda o conserto do cadastro.

## 2026-10-30 · CÓDIGO+CONDUTA · app do iPhone compilado SEM a chave da nuvem (worktree e rotina de renovação) · REINCIDÊNCIA de 11/07 · #p1fast #ios #env-xcconfig
- **Erro:** o app do conserto do Bruno (worktree, 01:02) e o compilado de teste da rotina do Flávio (01:09) saíram com `example.supabase.co`; eu dei os dois por prontos olhando só "BUILD SUCCEEDED" e o perfil. A rotina instalaria esse app no iPhone dele em 31/10 (a fonte dela nunca teve o `.env.xcconfig`).
- **Correção:** chave copiada do checkout principal; app do Bruno recompilado 01:21 com a chave; rotina copia a chave e RECUSA app sem ela (`reassinar.sh --testar` 15/15); gancho `~/.claude/hooks/p1fast-app-com-chave.py` barra instalação manual sem chave (catraca 12/12; controle real sem chave = barrado, com chave = passa). Prova: compilação de teste da rotina 01:2x com a chave e os 2 aparelhos.
- **Lição:** a lição de 11/07 estava escrita e não pegou — instalação de app agora passa por trava, não por memória.

## 2026-10-30 · CONDUTA · espera de instalação no iPhone presa por palavra do estado do aparelho · REINCIDÊNCIA de 08:49 · #p1fast #devicectl #regua
- **Erro:** a espera só aceitava `available`; às 16:00 o `devicectl list devices` mostrava o iPhone do Bruno `connected` → ~11 min parada (16:00:41–16:11:38) com o celular no cabo e a frase valendo. (08:49 foi o inverso: `available` casava `unavailable`.)
- **Correção:** `grep -qE "[[:space:]](available|connected)"` com 4 controles (connected/available casam; unavailable/disconnected não); instalado 16:11:41. Lição: estado do aparelho se confere contra a lista de valores reais, com controle de cada um, antes de ligar a espera.

## 2026-10-30 · CONDUTA · "tire esta senha": tirei só a porta da entrada; o checklist do stint continuou pedindo PIN · #p1fast #pin #regua
- **Erro:** publiquei `837dc761c` (porta "Quem está usando?" desligada) dizendo "a senha saiu do app"; a auditoria pedida por ele achou o 2º lugar real: Evento → "Checklist do stint" → "Quem é você?" → PIN (`ExecucaoStintRealView.abrirPessoa`). Antes a porta lembrava a pessoa e escondia esse pedido; sem a porta ele aparece. Antes disso, minha 1ª resposta descreveu a tela de e-mail+senha da conta sem medir o que o Bubi via.
- **Correção:** `abrirPessoa` abre direto e o selo "PIN" saiu (branch `claude/sem-pin-no-checklist-20261030`). Lição: pedido "tire X do app" = procurar TODOS os lugares que pedem X (`pinHash`, `PinSeguranca.confere`) e seguir cada um até uma tela real antes de dizer "saiu"; desligar uma porta pode expor a próxima.

## 2026-10-31 · CONDUTA · análise das voltas: "manhã começou parada no box" e "parou a ~400 m da linha" sem conferir no dado · #p1fast #voltas #inferencia
- **Erro:** a análise das voltas do Bubi (31/10) dizia que a gravação da manhã começou com o carro parado no box (o 1º ponto é a 15,3 km/h nas duas) e que à tarde o carro parou "a ~400 m da linha" (402 m é linha reta; pela pista foi na entrada da Curva da Bruxa, 2.881 m depois da linha). O revisor independente pegou antes de abrir.
- **Correção:** página, FICHA e memória corrigidas e conferidas no dado (`dados-voltas.json` sessoes[*].serie: 1º km/h e o metro da parada pelo traçado da melhor). Teste: Chrome sem janela, console limpo. Lição: lugar de parada se mede PELA PISTA (metro do traçado), nunca em linha reta, e "parado" só com o km/h do ponto lido.

## 2026-10-31 · CONDUTA · análise de arquitetura do dado (arquitetura-dado-20261031) · tratei motor ausente como falha
O que era: o relatório deu "0 de 45 gravações com motor" como o problema nº 1, sem conferir se a injeção já estava ligada; o Flávio corrigiu: "só estamos colhendo os dados do gps. não estamos ligados ainda na injeção".
Correção: motor virou "esperado nesta fase" + defeito latente do contador (acertar antes de ligar); página e anexo refeitos e reabertos. Prova: grep na página sem "0 de 45"; anexo com faltas 1–6 + "latente".
Lição: antes de chamar ausência de dado de falha, conferir a FASE do projeto (o que já devia estar ligado) — STATUS.md / ficha da etapa, ou perguntar.

## 2026-10-31 · CONDUTA · relatórios da arquitetura do dado (analise/anexo/resumo-simples-20261031) · voltei ao MOTOR já explicado
Sintoma: Flávio — "sobre o motor, eu já te expliquei, você voltou com esse assunto"; as páginas citavam contador do T4000 e "pedal da injeção".
Causa: não li a ficha project_p1fast_ft450_fueltech_ftcan (central = FuelTech FT450 desde 10/2026) e mantive o motor como item/caminho.
Correção: motor tirado das 3 páginas (cópias no scratchpad *-antes-fueltech.html); memória feedback_p1fast_motor_fora_ate_fueltech_ligar.md + linha no mapa. Prova: grep motor/t4000/injeç/pedal = 0 em analise e resumo; no anexo só a nota "fora deste estudo" e o nome de tabela t4000_live_events.

## 2026-10-31 · CONDUTA · .claude-exec/ultima-tarefa-pagina-volta-sozinha-20261031.md · horário estimado no futuro
Sintoma: o título do estado da obra saiu com uma hora estimada pelo volume de trabalho (20 min adiantada), não lida no relógio.
Correção: título trocado para "~19h35" na ficha e no passe 20261031-1936 (relógio 19h37). Prova: grep do título antigo na ficha = 0.

## 2026-10-31 · CONDUTA · .claude-exec/PACOTE-volta-sozinha.md + ficha da volta sozinha · horário estimado no futuro (REINCIDÊNCIA do mesmo dia)
Sintoma: escrevi "~20h", "~20h0x" e "~20h1x" no pacote e na ficha às 19h5x; a trava pegou só na gravação da memória.
Correção: carimbos trocados pela hora do relógio (19h59) e pela hora do arquivo de saída do roteiro (19h58); cópia antes em scratchpad dcdba463…/PACOTE-volta-sozinha.md.antes-carimbo. Prova: grep "~20h" no pacote = 0. Lição: carimbo sai de `date`/`stat` no MESMO comando, nunca digitado no Write.

## 2026-11-01 · CONDUTA · ~/Projetos/p1fast-backups/instalar-quando-bruno-ligar-sem-senha.sh · diagnóstico errado gastou a frase de 2 h
Sintoma: frase das 10h39 venceu sem instalar no iPhone do Bruno; 133 tentativas caladas; eu disse ao Flávio "conexão sem fio instável".
Causa: não li `devicectl device info lockState` — o aparelho estava BLOQUEADO (passcodeRequired: true, medido 12:39); ele teve de colar a frase de novo.
Correção: roteiro mede o bloqueio a cada tentativa, escreve "BLOQUEADO" no log e avisa 1× com som (respeita modo reunião); backup .bak-antes-aviso-bloqueado-20261101-1243. Prova: sintaxe ok; prazo vencido/ausente = saída 5; controle positivo no aparelho real 12:44 = BLOQUEADO; controle negativo "false" não casa.

## 2026-11-01 · CÓDIGO · ~/Projetos/p1fast-backups/instalar-quando-bruno-ligar-sem-senha.sh · "connected" não era aceito
Sintoma: 12:50 o iPhone do Bruno estava `connected` e desbloqueado, mas o roteiro esperava só a palavra `available` e ficaria parado até o prazo.
Correção: aceita `(available|connected)` como palavra inteira. Prova: controles connected/available aceita, unavailable recusa; rodada real 12:51 copiou, instalou 12:53:36 e a régua deu APROVADO.

## 2026-11-01 · CONDUTA · .claude-exec/desempenho-arquitetura-20261101/anexo-desempenho-20261101.html · número velho dito no presente
Sintoma: o anexo entregue às 12h35 dizia "o banco do Bruno, que nunca gravou stint, tem 0,8 MB" — medida de 30/10; depois da gravação de 31/10 o banco tem 1.359 MB (cópia 01/11 12h51).
Correção: frase trocada por "0,8 MB em 30/10 → 1.359 MB em 01/11 12h51"; backup .bak-antes-bruno-1320. Prova: `ls -l` nas duas cópias (794.624 × 1.358.667.776 bytes); grep "nunca gravou" no anexo = 0. Lição: medida de aparelho leva a data e não vira "tem" sem cópia do dia.


## 2026-10-27 · CÓDIGO · MainWindow.Live.cs + T4000Capture/Program.cs · religação derrubava a conexão do celular
Sintoma: teste de rua — no Wi-Fi o ao-vivo funcionava, no celular nunca voltou. Causa: o laço marcava a hora da
tentativa ANTES do ConnectAsync, que volta antes do phx_reply; conectar no celular > 2 s → o giro seguinte via
"offline há > 2 s" e derrubava a conexão nova antes da entrada, em laço. Correção 42535e946: Domain/ReligacaoNuvem.cs
(regra única; espera do FIM da tentativa; socket aberto sem join até 10 s). Prova: ReligacaoNuvemTests 3/3, controle
com a regra antiga reprova 2; Domain.Tests 609/609. Prova de campo (notebook, troca Wi-Fi → celular): NÃO VERIFICADO.
Lição: laço de religação nunca conta prazo a partir do INÍCIO de uma tentativa assíncrona que não terminou de verdade.

## 2026-10-27 — CÓDIGO — web/teste-aparelhos/index.html (vídeo do notebook: laço entra/sai na sala, 429, sala lotada)
Sintoma: "câmera não entrou no TV box", Meeting is full + /api/room 429. Causa: daily-js 0.93.0 emite 'left-meeting' quando a própria página
destrói a chamada velha; onVideoDown tratava como queda nova (laço), e 'error' + join rejeitado agendavam 2 religações. Correção c399a9fc3:
geração por chamada + uma religação marcada. Prova: tests/node-smoke-religacao-video-notebook.mjs 8/8 (558→4 e 202→2 entradas; controle 1b9857db6
reprova). Prova de campo no notebook: NÃO VERIFICADO. Lição: aviso de "saí da sala" de chamada que EU destruí nunca é queda.

## 2026-10-28 · CÓDIGO · TV do box (_design-reference/mockup-command-box-vista-piloto.html, coluna do mapa) · "ACEL"/"FREIO" do círculo G com 3,9 px
O que era: ao levar o círculo G para a coluna (52 px), os rótulos de dentro do desenho caíram de ~7,5 para 3,9 px na tela; a régua provar-coluna.mjs dava 9 px porque media letra de SVG pela escala da coluna, não do desenho (régua cega).
Correção: na coluna os rótulos saem do desenho e ficam ao lado (::before/::after, 9,76 px); régua mede SVG pela escala real e mede os ::before/::after.
Prova: provar-coluna.mjs fim e --pior: 0 letras < 9,7 px, 0 cobertos/cortes/fora; controle --controle-antigo acusa ACEL/FREIO 3,9 px.

## 2026-10-28 · CÓDIGO · TV do box (mockup, desenharTrechosMapa) · «N,N m do ápice» cortado na borda direita do mapa
O que era: texto sempre à direita da cruz; curva encostada na beira direita (giro da pista) saía cortada. medir-apice.mjs só olhava UM instante (fim do 21/06), onde não acontecia — régua cega.
Correção: texto que passa da borda da .b-map vai para a esquerda da cruz (text-anchor end). Prova: medir-perda-vivo.mjs seção C (cena sintética da volta 4 reproduz o corte) APROVADO; TV anterior REPROVA («15,1 m do ápice» sai do mapa). CORRIGIDO.

## 2026-10-28 · CÓDIGO · TV do box (mockup, faixa da volta inteira + topo do quadro) · tela "mudava de posição em operação"
O que era: fxEscala recalculava a escala de km/h a cada quadro pela volta em curso (17 trocas em 200 s da 21/06 → linha já desenhada pulava); o «Δ» de 15 px empurrava o gráfico 9 px; no topo do quadro cada número que mudava de largura empurrava os vizinhos (60+ mudanças) e a referência saía do quadro.
Correção: escala FIXA 60–180 km/h (fora encosta na borda), cabeçalho da faixa com 20 px fixos, casas do topo com largura fixa e referência em 2 linhas de altura fixa. Prova: faixa-fixa/medir-faixa-fixa.mjs e medir-topo-fixo.mjs APROVADO, TV anterior REPROVA nas duas. CORRIGIDO.

## 2026-10-28 · CONDUTA · auditoria TV fixa (revisor na retomada 1028-1813) · revisor parado e relançado
O que era: na retomada lancei um revisor novo; o da conversa anterior devolveu o laudo e eu PAREI o novo — mas a trava revisor-antes-da-entrega não enxerga revisor de antes do /clear (ficha reference_trava_revisor_nao_ve_revisor_de_antes_do_clear.md), então a abertura foi negada e precisei de um 3º revisor.
Lição: na retomada, revisor da conversa velha serve para corrigir, mas a trava só aceita o desta conversa; NÃO parar o revisor desta conversa. NÃO VERIFICADO além da negação da trava.

## 2026-10-30 · CÓDIGO · web/command-box/replay-tv.js (replay da TV) · vídeo parado 1–3 quadros à frente do dado
O que era: com o replay pausado a tela só re-buscava o vídeo se a diferença passasse de 60 ms; pausar depois de tocar deixava o quadro 44–119 ms à frente do número da TV. A régua antiga ("0 ms tocando") era tautológica (o relógio segue o próprio vídeo).
Correção: parado = busca exata (tol 0.001). Prova: provar-replay.mjs (lê o tWall desenhado no quadro) 35/0, pausado −20..+17 ms; tela antiga REPROVA 2 (69/119 ms); catraca tests/node-smoke-tv-video.mjs 49/0 (antiga 47/2). CORRIGIDO.

## 2026-10-30 · CONDUTA · bancada servidor-replay.mjs (replay da TV) · bancada com recurso que o notebook real não tem
O que era: escrevi na ficha que a bancada "imita POST/GET /api/gravar do notebook", sem abrir o servidor-video-local.ps1; o notebook real só escuta localhost e o GET devolve a lista, não o vídeo — a prova de tela passou contra um recurso que não existe no aparelho.
Lição: bancada que "imita" um aparelho se confere contra a fonte do aparelho ANTES de virar prova; a diferença vai para a ficha e para a decisão dele. Corrigido na ficha e dito no painel p1fast-replay-video-onde-1802.

## 2026-11-02 · CONDUTA · obra-replay-tv-20261030/medir-gravacao-daily.mjs (medição real na Daily) · robô dado como "pronto" sem testar o navegador
O que era: em 01/11 escrevi "robô pronto" só com sintaxe + leitura do relógio; a página do robô (setContent = about:blank) não é contexto seguro e a Daily recusa ("WebRTC not supported or suppressed") — a medição paga criaria a sala e quebraria logo depois.
Correção: página servida por https (rota falsa), navegador conferido ANTES de criar a sala, modo --sem-custo. Prova: --sem-custo APROVA (saída 0); controle com about:blank REPROVA (saída 3, nada criado na Daily). CORRIGIDO no robô; medição real ainda NÃO feita (falta a chave).

## 2026-11-02 · CONDUTA · passo a passo da chave da Daily (obra replay TV) · instrução que se anulava
O que era: pedi "copie a chave" e depois "copie e cole este comando com pbpaste" — copiar o comando trocou a chave na área de transferência; o arquivo ficou com o próprio comando (76 caracteres = o comando) e a Daily devolveu 401 (o robô parou sem criar nada).
Lição: passo que lê a área de transferência nunca pode pedir a ele para copiar outra coisa no meio; agora uma vigia pega a chave pelo formato assim que ele clica em copiar. NÃO VERIFICADO até a chave chegar.

## 2026-11-07 · CONDUTA · ios/p1fast-tv/Resources/cerebro-tv.js (cérebro empacotado no app da TV) · «o app já leva as contas» sem abrir o pacote
O que era: na PROPOSTA/ANEXO/painel escrevi que as contas dos 6 itens (posicao, tempoG, nuvemG, faixa.anteriores) «já vão no cérebro que o app empacota», copiando uma nota da FICHA; o empacotador só leva o que entrada-cerebro.js alcança e o pacote tinha 0 ocorrências (controle medirFrenagem: 2). O 3º revisor pegou.
Correção: as 3 peças dizem «o app ainda não recebe; falta abrir a porta, reempacotar e desenhar». Lição: «está no pacote» se prova com busca NO PACOTE e controle positivo, nunca com a prova da fonte web (42/42 roda contra web/). CORRIGIDO no texto (busca refeita 07/11: 0 × controle 2). Na retomada 1107-0131 a frase ainda estava na PROPOSTA (item «TV do navegador»): a correção tinha pego o rodapé e não o item. Corrigida; busca da frase nas 3 peças: 0.

## 2026-11-07 · CÓDIGO · web/command-box/cerebro/cerebro-tv-blocos-gps.js (blocoPosicao, meio da linha de posição) · bolinha e fantasma presos na ponta
O que era: o meio da linha era a MÉDIA de todas as passagens até 25 m; as voltas de box (contadas como válidas) ficam 10–20 m fora na faixa do box e puxavam o meio ~4 m → na TV do navegador a bolinha e o fantasma ficavam a 3–15% da linha (medido ao vivo, 15 amostras). Ele: «não está funcionando».
Correção: meio = MEDIANA das passagens até 5 m (POSICAO_MEIO_M). Prova: tests/node-smoke-tv-tempo-nuvem-posicao.mjs 44/44; contraprova no cérebro antigo 43/44 (volta torta 15 m move o meio −0,8→+2,9 m); controle 2 m entra. Medição ao vivo depois: medicoes-tela/linha-posicao-aovivo-depois-20261107.jsonl.
SUPERADA em 07/11 01h06 pelo conceito dele (linha = largura da pista DESENHADA no mapa, não o traçado das outras voltas): o meio agora é a linha central oficial do mapa e não há mais mediana nem POSICAO_*; prova 56/56 (seção 4 reescrita).

## 2026-11-07 · CÓDIGO · web/command-box/cerebro/cerebro-tv-blocos-gps.js (blocoPosicao) + mockup (desenharPosicao) · legenda «sem fantasma: falta uma volta válida fechada» mentindo
O que era: com volta válida guardada, mas a passagem dela naquele ponto fora da pista do mapa (ao vivo: a saída do box de 185,2 s contando como válida, erro 1), o fantasma some e a tela escrevia «falta uma volta válida fechada» — falso. Medido ao vivo na aba do meu controle (medicoes-tela/pista-do-mapa/medir-pos-aovivo.saida.txt).
Correção: o cérebro devolve semFantasma («falta uma volta válida fechada» só sem volta; senão «a vN passou fora da pista do mapa neste ponto» ou «não tem GPS neste ponto») e a tela mostra esse motivo. Prova: npm run smoke:tv-tempo-nuvem-posicao 56/56; contra o cérebro de antes reprova os 2 controles novos (54/56, saída 1).


## 2026-11-07 · CÓDIGO · web/command-box/cerebro/cerebro-tv-blocos-gps.js (blocoPosicao, semFantasma) · legenda «a vN não tem GPS neste ponto» mentindo
O que era: quando a volta de referência não tem ponto no corte do carro, a TV escrevia «a v2 não tem GPS neste ponto»; ao vivo (medicoes-tela/pista-do-mapa/medir-pos-aovivo-6min-b.saida.txt, 86 leituras) a v2 tinha GPS — ela era a volta de ENTRADA no box (contada como válida, erro 1) e não passou por ali.
Correção: texto «a vN não registrou passagem neste ponto» (vale para buraco no GPS e para volta que saiu da pista). Prova: npm run smoke:tv-tempo-nuvem-posicao 57/57 (controle novo: voltas sem ponto a ±0,02 do carro); contra o cérebro de antes 56/57, saída 1, com o texto antigo. Lição: na prova, usar a0.pa (perfil congelado), não a0.s.perfilAtual (cresce depois da amostra) — o 1º controle passou pelo ponto errado.

## 2026-11-07 · CÓDIGO · web/command-box/cerebro/cerebro-gps-tv.js + cerebro-tv-blocos-gps.js (blocoPosicao) · bolinha só aparecia depois da 1ª passagem pela chegada
O que era: a posição lia só s.perfilAtual, que o cérebro só cria depois de o carro cruzar a chegada desde que a tela abriu → TV aberta no meio da volta ficava em «aguardando o carro na pista» (medido 70,4 s, medicoes-tela/pista-do-mapa/espera-bolinha-antes.saida.txt). Ele 07/11 01h58: «a bolinha não está on line».
Correção: pontoAgora a cada ponto com posição, sem depender da chegada; blocoPosicao usa perfilAtual OU pontoAgora. Prova: tests/node-smoke-tv-tempo-nuvem-posicao.mjs 72/72; contraprovas 63/72 e 61/72 (saída 1); ao vivo 2,4 s e 7,8 s com voltaAtual null (espera-bolinha-depois.saida.txt).

## 2026-11-07 · CÓDIGO (ambiente de DEV) · servidor da TV no navegador (:5199) · aba nova carregava o cérebro VELHO
O que era: `python -m http.server` sem Cache-Control → o Chrome guarda o arquivo por estimativa e uma aba aberta depois da mudança usa a cópia velha (02:10, aba x=1794028251: cerebro-gps-tv.js transferSize 0 / deliveryType cache, sem pontoAgora). Servidor sem cache sozinho NÃO basta: a cópia já guardada continua valendo.
Correção: servidor-sem-cache.py (Cache-Control: no-cache) + renovar a cópia guardada (fetch {cache:'reload'}) ou usar porta nova (:5198, nada guardado). Prova: x=1794028416 e x=1794028477 com versaoNova=true. Lição: toda medição de tela confere a versão NA aba (chave nova presente) antes de valer.

## 2026-11-07 · CÓDIGO · .claude-exec/obra-appletv-20261102/emissor-canal-teste.mjs · voltas de box válidas na TV de teste (erro 1) + sem gVert/giroZ
O que era: a gravação de 31/10 acaba 10,7 s depois de parar no box (o cérebro pede 20 s) e a repetição emendava direto na saída do box → volta de 185 s válida, fantasma e anel verde «−16,51 s» falsos; o emissor também descartava gVert/giroZ que o notebook manda; --so-converter cortava a saída no cano.
Correção: 30 s parado no box entre repetições (CAIXA_S), gVert/giroZ repassados, saída só depois da escrita. Prova: medicoes-tela/erro1-box/prova-erro1-box.mjs — contraprova sem box nada descartado; prova = resfriamento + parada + aquecimento → APROVADO. Lição: defeito visto só na TV de teste se tria primeiro no emissor antes de mexer no cérebro.

## 2026-11-07 · CÓDIGO · TV do box (_design-reference/mockup-command-box-vista-piloto.html, pista da visão geral) · pista poluída + alfinetes de ápice da volta FICTÍCIA na TV
O que era: no modo TV a pista desenhava pancadas (bolinhas brancas), anéis laranja e «N voltas» (Flávio 07/11 08h09: «estão poluindo a pista») e ainda mostrava a camada de DEMONSTRAÇÃO do mockup ([data-points]: 8 curvas inventadas, riscos dourados e alfinetes de ápice pintados de verde/vermelho por FAKE_LAPS) — dado fictício na tela da TV.
Correção: desenharPancadas sai vazia no modo TV (contagem segue na coluna; lugares numerados na visão Suspensão); CSS html.modo-tv esconde [data-points]/[data-signs]; updateReveal não roda no modo TV.
Prova: node tests/node-smoke-gps-tv.mjs 108 ok/0 (2 itens novos «TV (07/11)»); controle com a cópia antiga (_versoes/mockup-antes-pista-limpa-0810.html) = 106 ok/2 fail nesses 2; tela do meu controle: pancadas na pista 0, alfinete verde 0, trocas 1 e trechos reais 21 seguem, coluna «pancadas 9».
## 2026-11-06 · CÓDIGO · tests/node-smoke-canal-recusa.mjs (prova nova do canal, item 1b) · quebrava na pasta «P1 Fast»
O que era: o caminho da ponte saía de `new URL(...).pathname`, que deixa `%20` no lugar do espaço; no worktree sem espaço passava (22/0) e na oficial dava ENOENT — só apareceu depois da junção.
Correção: `fileURLToPath(new URL(...))` (035cea672). Prova: na oficial 22 ok/0 falha; controle ponte fcdc9e163 = 17 falhas; prova antiga = ENOENT na mesma pasta. CORRIGIDO. Lição: prova nova roda também na pasta com espaço antes da junção.
Somado 06/11 00:38 — o mesmo defeito em mais 2 provas antigas, só visível na oficial: tests/node-smoke-montar-p1box-tv.mjs (RAIZ por `.pathname`) e tests/node-smoke-religacao-video-notebook.mjs (cwd do `git show` por `.pathname` → spawnSync git ENOENT). Correção: `fileURLToPath`. Prova: 17/0 e 8/0 na oficial; controle (versão HEAD na mesma pasta) = 0 ok/6 falha ENOENT e 5 ok/1 falha; smoke da oficial prova por prova 93/95 (só as herdadas schema-parity e tv-video). CORRIGIDO. Lição: buscar `.pathname` em tests/ inteiro, não só na prova que quebrou.

## 2026-11-06 · CÓDIGO · ~/Projetos/p1fast-reassinar-celular/reassinar.sh (rotina que reassina o app no iPhone) · reinstalava sem estender a validade
O que era: o Xcode reaproveita o perfil do cache enquanto ele vale — de 31/10 a 06/11 as 22 recompilações saíram com o perfil de 30/10 (vencimento previsto 06/11 01h08), e o Xcode estava sem conta Apple ("No Accounts"), então nenhum perfil novo sairia; a rotina dizia "INSTALADO" toda hora e o app ia parar.
Correção: com conta e ≤48 h, o perfil que vai vencer sai do cache (estado/perfis-aposentados, nunca apagado) e volta se a compilação falhar; sem conta, aviso exato. Prova: --testar 26/26 + controle (rotina antiga) saída 1; real 06/11 00:56 com a conta de volta = perfil 6f97e0d9 vence 13/11 00:56, instalado no iPhone. CORRIGIDO. Lição: «INSTALADO» não é prova de validade nova — conferir que o vencimento MUDOU.
Somado 06/11 01:2x (revisor independente, 7 achados): a decisão arredondava as horas (48 h 44 min reinstalava sem trocar o perfil), «NÃO renovou» só ia ao log, falha com a conta vencida dava o aviso do iPhone, o log guardava «Writing error result bundle» em vez do erro real (~35 falhas de 04–05/11 sem motivo legível) e não havia trava contra duas rodadas. Correção: régua única em segundos, aviso com som, falha classificada (texto do iPhone longe medido), trava com pid. Prova: --testar 45/45 com simulação de ponta a ponta; provas-reassinar-mutacoes.sh 11/11; controle na rotina anterior 1/11. CORRIGIDO. Lição: catraca que confere ordem de linhas (grep) não prova o comportamento — rodar a própria rotina numa pasta de mentira.

## 2026-11-06 · CÓDIGO · .claude-exec/gestao-arquitetura-20261105/provas-item-3.sh (catraca do item 3, seção 12) · prova da nuvem reprovava sem defeito no sistema
O que era: a cópia de trabalho da catraca vinha do `mktemp -d` (/var/folders) e o docker do Mac (colima, `mounts: []`) só monta $HOME — a função da nuvem chegava VAZIA no edge-runtime e a prova local caía (CONTROLE 403 e relógio 0/3), embora o mesmo commit desse 28/28 rodando da worktree.
Correção: pasta de trabalho em `~/.cache/provas-item-3.XXXXXX` + a seção 12 confere antes que o container enxerga `index.ts` da cópia. Prova: controle (arquivo em pasta do mktemp = container vê vazio; em ~/.cache = vê o arquivo); rodada 4 = 88 ok, 0 falha, nuvem 28/28. CORRIGIDO. Lição: toda prova com `docker run -v` de pasta temporária usa pasta dentro de $HOME.

## 2026-11-06 · CÓDIGO · .claude-exec/gestao-arquitetura-20261105/provas-item-5.sh (catraca do item 5) · 2 falhas de régua na rodada 3
O que era: o leitor dos públicos do Domain cortava no 1º «(» e lia «static» em `public static (A a, B b) ParaGravar(` (retorno em par); a busca `-Path\b` casava dentro de `Test-Path`/`Join-Path`. Sistema certo nas duas (ParaGravar REF 3 × BASE 0; 5 -LiteralPath, 0 -Path).
Correção: tira o par antes de achar o nome + fail-closed para palavra reservada + `(?<![\w-])-Path\b`, cada um com controle. Prova: rodada 4 = 116 ok, 0 falha, impressão igual. CORRIGIDO. Lição: régua de texto em C#/PowerShell testa a forma nova da linha (par, nome de comando com hífen) antes de rodar.

## 2026-11-06 · CONDUTA · memória do projeto (MEMORY.md + fichas da T4000) e item 6 da fila · tratei a Injepro T4000 como a injeção atual
O que era: o Flávio cobrou (06/11 09h3x) que eu trabalhava com a T4000, mas a injeção já é a FuelTech FT450 (ligada ao notebook em 05/11) e vai virar FT470. O índice da memória ainda dizia «INJEÇÃO lê-se pela USB: T4000» e a fonte da verdade da versão oficial ainda diz «Injepro (T4000)»; o item 6 listava as tabelas t4000_live_* sem dizer que são legado.
Correção: 4 fichas da T4000 marcadas SUPERADAS (cópias .bak-antes-fueltech-20261106), índice e guia FuelTech atualizados com o estado medido (nuvem: todo motor guardado é da Injepro de 21/06; nenhum dado FuelTech). Painel do item 6 ganhou a pergunta do motor da FuelTech. Prova: grep no índice (3 linhas trocadas) e nas 4 fichas (aviso presente). CORRIGIDO na memória; doc da versão oficial NÃO mexido (vai pela obra do motor). Lição: antes de citar central de injeção, ler o guia FuelTech de 04/11.

## 2026-11-06 · CONDUTA · ios/p1fast-ios/Sources/Auth/LoginView.swift (worktree nuvem-segura) · máscara de leitura deixou passar número de 6 dígitos sem aspas
O que era: li a LoginView com máscara só para `"[0-9]{6}"` (entre aspas); a linha 302 tem o número fora de aspas e ele apareceu na saída do terminal (transcrição local da sessão; nenhum arquivo, memória ou painel gravado com ele). A senha já é pública no GitHub desde 06/05 (troca = P1 do painel).
Correção: máscara forte `s/[0-9]{4,}/[num]/g` + e-mail em toda leitura desses arquivos; a obra do item 6 tira o número dos 2 arquivos. Lição: em arquivo com segredo, mascarar QUALQUER sequência de dígitos, não só a forma esperada.

## 2026-11-06 · CÓDIGO · tools/trocar-senha/trocar-senha.html + tools/prova-local-trocar-senha.sh (worktree nuvem-segura) · página dizia «senha não confere» em falha de rede; prova 9/12 com verde cego
O que era: todo erro da entrada virava «não conferem»; na prova, o servidor de login cru recusava o pré-voo que pede «apikey» (a nuvem real libera) → a página morria em net::ERR_FAILED e até o T1 «senha errada» passava sem chegar ao servidor; o controle C1 esperava 1 falha onde a lógica dá 2.
Correção: página separa recusa de credencial × «sem conexão»; repassador responde o pré-voo com os cabeçalhos copiados da nuvem (curl OPTIONS 06/11); T1 exige 400 da nuvem; T6 novo (rede cortada); C1 = 2 alvos exatos. Prova: rodada 4 = 12/12, C1 BATEU (commit a3e0a9767). CORRIGIDO. Lição: prova de página contra servidor local registra a rede da página antes de acreditar no texto da tela.

## 2026-11-06 · CONDUTA · item 6, troca de senha (página tools/trocar-senha) · pedi 3 vezes uma troca que ele já tinha feito às 13h09
O que era: ele perguntou «o que está esperando?» e eu respondi da minha conversa («falta você trocar») sem olhar o registro de login da nuvem, que eu posso ler e mostrava a troca feita às 13h09; segui repetindo instruções e reabri a página.
Correção: conferido no auth_logs (entrada 200, gravação 200, encerrar todas 204), aba fechada, área de transferência limpa. Lição: ação dele que deixa rastro (login, nuvem, arquivo) se confere no rastro ANTES de repetir o pedido ou dizer que espero por ele.

## 2026-11-06 · CONDUTA · migração conta do iPhone · cópia .bak do .env.xcconfig nasceu DENTRO do repositório (não ignorada)
O que era: o .gitignore só cobre «.env.xcconfig» exato; a cópia «.env.xcconfig.bak-…» apareceu como arquivo novo e o auto-save a levaria ao git (sem senha, só a chave pública).
Correção: movida para p1fast-backups/conta-iphone-20261106/ (600) antes de qualquer commit (`git log --all` vazio). Lição: cópia de arquivo fora do git vai para a pasta de backups, nunca ao lado dele no repositório.

## 2026-11-07 · CONDUTA · fecho da junção 2 da TV box · tratei o P1 Fast como se tivesse produção («há o que migrar», «0057 pede a frase do dia»)
O que era: ele já tinha dito que o P1 é direto e não tem produção; eu segui com o vocabulário de migração e ainda inventei uma exceção (troca de estrutura) que ele não pediu.
Correção: memória feedback_p1fast_publica_sem_frase reescrita («P1 NÃO TEM PRODUÇÃO»), bloco da trava passa a parar só apagar DADO e teste no canal do carro; drop/recria de função livre. Lição: no P1, fecho diz «no ar / ainda não subiu», nunca migrar nem frase.

## 2026-11-07 · CÓDIGO · .claude-exec/obra-plano-tvbox-app-20261106/trava-p1fast-bloco.py · o bloco nunca reconheceria a publicação da TV (p1box)
O que era: eh_p1fast tratava as marcas genéricas «vercel --prod»/«vercel promote»/«--prod » como «outro projeto» → todo deploy do p1box seguia BLOQUEADO; o aplicador antigo teria reprovado e voltado a cópia.
Correção: marcas genéricas fora da lista de «outro projeto» (P1FAST_MARCAS_GENERICAS); ensaio numa cópia da trava = 10/10 (5 do P1 passam, 5 controles barrados: CDAI ×2, Casa, apagar dado P1, canal do carro). Trava real ainda NÃO VERIFICADO (depende do aplicador que ele roda).

- 07/11/2026 · CONDUTA · volta-sozinha v3×v4: afirmei (passe 1107-1507) que o app passaria a mostrar «volta de resfriamento»; a fonte (motivoInvalida: entradaBox vence) e o banco mostram «entrou no box». LIÇÃO: efeito na TELA se confere no campo que a tela lê (voltas.motivo_invalidacao), não no pacote. Prova: consulta no banco 18:11 UTC.

## 2026-11-07 · CONDUTA · ios/p1fast-tv/Sources/App/Info.plist · xcodegen de TESTE (scratchpad) reescreveu o Info.plist do app
Causa: project.yml de teste fora do repo com `info: { path: <Info.plist do repo> }` — o xcodegen GERA o plist nesse caminho
(sumiram P1TV_CANAL, UILaunchScreen, nome). Correção: `git checkout --` em ~1 min (grep P1TV_CANAL = 2); teste passou a usar CÓPIA
do plist no scratchpad + `excludes: ["App/Info.plist"]`. Lição: projeto de teste nunca aponta `info.path` para arquivo do repo.

## 2026-11-07 · CONDUTA · ios/p1fast-tv/Sources/TelaPista.swift (visão «Pista 3D») · entendi «3D» como INCLINAR a pista
O que era: ele pediu efeito 3D na pista da visão geral; fiz uma visão nova com a pista inclinada em perspectiva (615388e21, Apple TV 19h01). Ele (07/11 ~20h15): «vc entendeu errado [...] 3d glass [...] não inclinar [...] o meu foco é qualidade na imagem do componente».
Correção: proposta ?tv=1&proposta=vidro na TV do navegador — pista de vidro em relevo (luz, reflexo, sombra), sem inclinar, no próprio mapa da visão geral. Lição: «3D» em componente de tela = acabamento (vidro/relevo/luz) no lugar onde ele já está; perspectiva/inclinação ou visão nova só se ele disser.

## 2026-11-08 · CÓDIGO · ios/p1fast-tv/Sources/TelaGeral.swift (PosicaoNaPista, carro no lugar da bolinha) · carro saiu 1,3× e não o dobro
O que era: `Image(...).aspectRatio(.fit).frame(width: 36 * k)` dentro de `.position` na faixa de 18·k — o .position propõe a altura da
faixa e o carro encolheu para ~31 px (bolinha = 23,5 px; pedido = o dobro); a sombra (offset 13·k) caiu fora do asfalto. Foi assim para a
Apple TV às 13:48. Correção: altura explícita `36·k·h/w` (sem aspectRatio) + `.zIndex(1)` no HStack da faixa. Prova: foto do simulador
próprio 13:58, carro ~45 px numa tela de 1080p (36·k com k=1,308), sem cobrir o vídeo. Lição: imagem posicionada com `.position` precisa de largura E altura
explícitas; conferir o tamanho na FOTO, não no número do código.

## 2026-11-08 · CÓDIGO · ios/p1fast-tv/Sources/TelaGeral.swift (PosicaoNaPista, LuzDoCarro) · luz sob o carro andava fora de compasso com o carro
O que era: `.animation(.easeOut 0,12 s)` dentro de LuzDoCarro comandava também o deslocamento herdado do `.position` (foto em 0,2 s linear): a luz chegava antes. Correção: luzes como background/overlay da foto + `.geometryGroup()` antes do `.position`. Prova: simulador, carro x 110–520, ANTES média 2,11 px/máx 20,9 (61 quadros) × DEPOIS média 0,38/máx 0,9 (46 quadros); smokes 15/15. Lição: peça que anda junto com outra não pode ter `.animation` própria sem `.geometryGroup()`; medir essas diferenças em node, porque o `awk` em pt_BR comparou número como texto.

## 08/11/2026 — CONDUTA — conferi o site da TV na página errada
Disse a ele e pus no painel que o site estava no pacote de 07/11 17h16, olhando /mockup-command-box-vista-piloto.html; a TV real é /tv/ (tools/montar-p1box-tv.mjs). LIÇÃO: endereço publicado sai do montador, não do nome do arquivo-fonte. Prova: refeito em p1box.vercel.app/tv/ com controle (VOLTAS=4, pv-afazer=0); a conclusão «não subiu» se manteve.

## 2026-11-08 · CÓDIGO · tests/node-smoke-tv-velocidades.mjs · checagem do carro exigia trecho de código já trocado
ERRO: a linha «conserto do carro preservado» pedia `.frame(width: 36 * k...`, que saiu no commit a4b508d92; o teste ficou reprovando sem ninguém ver, porque não está em smoke:tv-app nem smoke:arquitetura.
CORREÇÃO: a régua agora cobra a altura explícita atual. TESTE: 62/62; controle sem a altura explícita = 61/62 REPROVADO; restaurado = 62/62.

## 2026-11-08 · CÓDIGO · TV do box (_design-reference/mockup-command-box-vista-piloto.html, camada «ARRANJO DO APP 08/11») · foto do carro fora do pacote do p1box
O que era: o fetch da foto do carro montava o endereço por partes ('/web/.../carro-traseira/' + nome + '.png'); o montador-p1box-tv só leva ao ar o arquivo de fetch com endereço completo → no site o carro sumiria (a foto local passava porque o servidor local serve tudo).
Correção: 2 endereços escritos por inteiro; nunca escrever fetch('...') em comentário (o montador lê como peça). Prova: pacote de b4e1f5cb5 com as 2 fotos (sha1 = origem) e prévia dpl_7yoche 108/108.

### 09/11/2026 · CÓDIGO · ios/p1fast-tv TelaVisoes.swift + TelaReplay.swift — replay inalcançável pelo controle remoto
- Erro: (1) ao vivo o selo do canto (abre o replay) nunca recebia foco: nada alinhado embaixo dele e fora de focusSection; (2) tocando, a barra
  some (opacidade 0) e os botões dela deixam de ser focáveis; nenhuma seta a trazia de volta (na web qualquer tecla traz).
- Correção: `.focusSection()` no quadro; foco no selo ou nas visões manda «mexeu». Prova: teste XCUIRemote no simulador 0 falhas + 2 sabotagens
  reprovando no passo certo (obra-appletv-replay-20261109/prova-controle-remoto). Lição: tela de TV só está pronta depois de percorrida pelo CONTROLE.

## 2026-11-09 11:28 · CONDUTA · ~/.claude/retomadas (passe de outra janela)
- ERRO: preenchi o passe com `ls -t …1127*.md | head -1` e peguei o passe da janela TREINAMENTO (criado 9 s depois do meu), escrevendo nele.
- LIÇÃO: o passe se acha pelo nome que o gancho imprimiu (RETOMAR <id> → <data>-<id>-<projeto>.md), nunca pelo «mais recente».
- PROVA: passe do treinamento devolvido ao modelo vazio (diff com o modelo = igual); o texto foi para 20261109-1127-p1fast.md.

## 2026-11-09 · CONDUTA · tests/node-smoke-tv-piso-real.mjs (pista curvando na faixa)
- ERRO: a curva da faixa mudou as chamadas PosicaoNaPista/PisoCorrendo e a catraca do piso passou a reprovar 2 itens; a janela anterior rodou só a catraca nova e deu «ligada no smoke:tv-app» sem rodar a cadeia inteira (que parava no piso e nem chegava na nova).
- LIÇÃO: mudança em TelaGeral.swift = rodar `npm run smoke:tv-app` inteiro antes de dizer pronto. Prova: 101 ok, 0 falhas (09/11 12h2x).

## 2026-11-09 12h5x · CÓDIGO · web/command-box/cerebro/cerebro-tv-blocos-gps.js + ios/p1fast-tv/Sources/TelaGeral.swift (carro «saindo da pista» sem ter saído)
- ERRO: a borda da posição era 6 m da linha do meio, mas as voltas limpas de 31/10 vão até 7,3–7,7 m (14h19) e 10,8 m (16h35, GPS pior) no p99 → o carro «saía» em 14–29% dos pontos de volta limpa (medir-por-volta.mjs em .claude-exec/medicao-limite-pista-20261109/).
- CORREÇÃO (7e32b26f1): POSICAO_LIMITE_M = 11,5 m no cérebro; TelaGeral x() anda só até PisoCorrendo.meiaCaminhoDoCarro → no limite a roda encosta na borda, nunca na zebra.
- PROVA: tests/node-smoke-tv-limite-pista.mjs 11 ok/0 (com controles), no `npm run smoke:tv-app` (rc 0, 84/21/36/29/14/11/7/101); simulador A12A773C, 40 fotos do replay 31/10 11h19 V3 andando: carro sempre no asfalto, perto da borda nas fotos 37–40, nunca na zebra.

## 2026-11-09 13h19 · CÓDIGO · ios/p1fast-tv/Sources/TelaReplay.swift (do rodapé, «cima» caía na coluna errada)
- ERRO: na janela REPLAY · ESCOLHER, da coluna 2 descer ao rodapé e apertar cima às vezes levava à coluna 3: o foco nativo já tinha posto ultimaColuna = 3 ANTES do onMoveCommand chegar, e o app pedia a coluna errada (diag caminhos11: «k2 k3 MV3 p3»).
- CORREÇÃO: @State colunaDoRodape gravada quando o foco ENTRA no rodapé; voltarAColuna usa colunaDoRodape ?? ultimaColuna (pedido + conferência mantidos). O «pede de novo» do conserto 1 sozinho NÃO resolvia (caminhos10: 1 falha em 2).
- PROVA: UITest CaminhosDoFlavioUITests/testCaminhos ×5 até falhar = 5/5 passaram, caso C → «V3» [col2] nas 5 (scratchpad 7bf1c278…/caminhos14.log; impressão do app antes = depois 0fb9dbb7…). Régua da montagem também consertada (alvo preso ao rótulo, sobe do rodapé).

## 2026-11-09 13h4x · CONDUTA · Apple TV «Apple Cinema (4)» (instalação a partir de cópia parcial)
- ERRO: às 13h19 a TV foi instalada de uma cópia limpa SEM o TelaGeral/CurvaDaPista/cérebro do dia → voltaram 3 consertos já entregues (faixa curvando, carro na zebra/limite, freada variando na faixa de baixo). Flávio: «mudou nada».
- LIÇÃO: a Apple TV é UMA só; instalar sempre pelo worktree inteiro (instalar-na-appletv.sh), depois de `npm run smoke:tv-app` + faixa-fina, e conferir no build o md5 do cerebro-tv.js = worktree e TelaGeral/CurvaDaPista compilados. Cópia parcial só para simulador.
- PROVA: 13h44 instalado pelo worktree (smoke:tv-app rc 0; faixa-fina 18/0; cerebro-tv.js do .app = worktree 36985e51…; TelaGeral e CurvaDaPista no log do build; processo p1fast-tv 1965 vivo na TV).

## 2026-11-09 · CÓDIGO · ios/p1fast-tv/tools/replay-do-app.js + entrada-cerebro.js · replay da Apple TV entrava ACELERADO
O que era: o cérebro da tela nasce vazio e alcançava o início da volta quadro a quadro; a tela mostrava o carro correndo por esses minutos (medido: 256 s + 233 s de pista nos 2 primeiros quadros de 100 ms, volta 3 de 31/10 11h19).
Conserto: iniciar() põe o cérebro em dia antes de devolver (ainda sob «montando o replay… aguarde»); replayTique só devolve a barra enquanto «preparando» (pulo para frente segura o último quadro). Commit ae50f1449.
Prova: node tests/node-smoke-tv-app-replay.mjs 106 ok/0 (controle: pacote antigo 99/7); smoke:tv-app rc 0; simulador: 1º quadro do replay = volta 3 em 0:01,2 e daí 1,98× constante (75,4 s de volta em 38 s). Apple TV: instalado em Release pela janela «trecho dourado» (build 14:06, commit 85fa41cc4; cerebro-tv.js do .app md5 2c7f0d55… = HEAD, com o conserto).

## 2026-11-09 14h5x · CÓDIGO · ios/p1fast-tv/Sources/TelaGeral.swift (desenharOuro) · trecho dourado não piscava inteiro
- ERRO: só o halo pulsava; o corpo ficava aceso direto, o degradê escurecia uma ponta e um reflexo corria por um pedaço → Flávio: «a linha do trecho toda não está piscando quando é recorde».
- CORREÇÃO (ef9022dda): uma camada só com opacidade env×(0,12+0,88×pulso), cor única, sem reflexo. Prova: node-smoke-tv-trecho-dourado 28/0 (controle reprova o jeito antigo); simulador em rajada ~700 px aceso ↔ ~5 px apagado, linha inteira. Lição: «piscar» = a peça TODA acende e apaga; efeito parcial lê como defeito.

## 2026-11-09 20h · CÓDIGO · ios/p1fast-tv/Sources/Cerebro.swift (Frenagem.Passagem) · aba Frenagem do app em «Aguardando o cérebro» no stint de 31/10 13h35
O que era: (1) o replay só mostrava volta já FECHADA no instante (stint de 1 volta = vazio); (2) no app, passagem ok:false («sem o zero do box») vem SEM `freou`; o Swift exigia o campo e descartava o pacote inteiro.
Conserto: replay usa a sessão inteira (cerebro-replay.js sessaoInteira); `freou: Bool?` + `== true` em TelaFrenagem.swift. Freadas NÃO tinham o defeito (freadasEnxuto sempre manda `freou`).
Prova: tests/node-smoke-tv-app-replay.mjs seção 13 128/0 (controle «freou obrigatório» reprova; enxuto sem freou reprova); smoke:tv-app rc 0; simulador mostra V1 2:39.360 no 1º quadro; Release instalado e aberto na Apple TV.

## 2026-11-09 20h2x · CÓDIGO · web/command-box/cerebro/cerebro-frenagem-trecho.js (serieDensa) · gráfico de G da Frenagem desenhava G sem o zero do box
O que era: em 31/10 13h35 (sem zero do box) a linha de G saía deslocada ~−0,5 G (reta acelerando marcava −0,45; G pela velocidade +0,03 a +0,12); a medida já recusava, o gráfico não.
Conserto: série só leva G com z === true nos dois pontos; app e TV web já pulam G nulo. Pacote do app reempacotado (a733b578d4fda92f).
Prova: node-smoke-tv-app-replay 130/0 (13h35 sem G; controle 11h19 com G; conta antiga reprova com 1434 pontos); smoke:tv-app rc 0; tv-visoes 120/0; arquitetura 69/0; frenagem-trecho 23/0; simulador sem a linha; Apple TV instalada.

## 2026-11-10 · CÓDIGO · TV do box (_design-reference/mockup-command-box-vista-piloto.html, posições do Ponto ideal) · pacote do p1box sem layout-ponto-ideal.json
O que era: a página buscava as posições por variável (fetch(PI_LAY_ARQ)); o montador-p1box-tv só leva o arquivo achado em fetch('...') por extenso → no site a TV abriria sem as posições que ele acertou. Pego ao montar, ANTES de subir.
Correção: fetch('/web/command-box/layout-ponto-ideal.json') por extenso + catraca node-smoke-tv-ponto-ideal (endereço por extenso; controle por variável reprova): 69/0; pacote remontado leva o arquivo. Mesma lição da foto do carro (08/11): endereço de fetch sempre inteiro.

## 2026-11-10 · CONDUTA · web/command-box/curva-inteira-tela.js (formato da freada) · tela desenhada sem ler a referência aprovada
- ERRO: desenhei a barra da freada no padrão das caixas da aba sem ler antes ~/.claude-decisoes/licoes-globais.md nem as telas já aprovadas (web/cockpit/cockpit-volta-real.html, ios/p1fast-ios/Resources/Cockpit/cockpit-app.html) → Flávio ao ver: «nossa que gráfico horrível... faça algo premium»; uma rodada inteira refeita.
- CORREÇÃO: refeito com a referência lida (sólido 3D em tubo de vidro + painel de rolagem, commits b1d22b4d2 e 0d8ee65c0). Prova: `npm run smoke:tv-curva-inteira` 104 ok, 0 falhas (32 controles); tela medida no Chrome sem janela em 28 leituras (7 curvas × 2 feitas × 2 proporções) = 0 defeito, 14 de 14 defeitos plantados acusados. Aprovação dele ao 3D: NÃO VERIFICADO (ainda não comentou). Lição: antes de desenhar tela, ler licoes-globais e a tela aprovada mais próxima.

## 2026-11-10 · CÓDIGO · web/command-box/curva-inteira-tela.js (tela única do Ponto ideal, coluna do meio) · a FEITA de fora das 5 melhores e das 5 últimas ficava sem ponto e sem coluna
- ERRO: em dia de pista, com a melhor entre as 5 últimas, um botão da FEITA escolhe a 6ª volta mais recente; ela não é das 5 melhores nem das 5 últimas e ficava SEM ponto nos 2 gráficos e SEM coluna na faixa (4 de 7 curvas no dia simulado de 30 passagens). Demorou a aparecer porque o roteiro de medição só clicava os botões da FEITA na 1ª curva (régua cega).
- CORREÇÃO (commit c42a2cfe2): `voltasDaPisada(tp, feitaV)` leva a FEITA junto das últimas e a escala do gráfico B abre até ela. Prova: `npm run smoke:tv-curva-inteira` 149 ok, 0 falhas (seção 10, com o caso «feita de fora longe da caixa» e controles); medição 6 no Chrome sem janela, com todos os botões da FEITA nas 7 curvas: a feita mostrada = a pedida em 105 de 105 leituras, 1 ponto laranja em cada gráfico e 1 coluna laranja em 189 de 189 (.claude-exec/obra-ponto-tela-unica-20261110/provas/resumo-6.txt). Lição: o roteiro de medição passa por TODOS os botões em TODAS as curvas, não só na 1ª.

## 2026-11-10 · CÓDIGO · web/command-box/curva-inteira-tela.js (tela única do Ponto ideal, faixa das passagens) · números colados na TV com 10 voltas
- ERRO: na TV 16:9 com 10 voltas na faixa, as saídas de 5 letras («101,6») ficavam a 3,4 px uma da outra (0,56 de uma letra) e 7 delas passavam 0,6 px da própria casa: o rótulo «SAÍDA km/h» mandava na largura da 1ª coluna (61,3 px). Entregue como «0 defeito» porque a medição tolerava 1 px de transbordo e não media a folga entre vizinhos (régua cega); pego na auditoria, ao olhar a foto do dia simulado e medir (provas/folga-faixa-ANTES-do-acerto-resumo.txt).
- CORREÇÃO (commit e2c662721): com mais de 6 voltas o rótulo da linha vai sem a unidade (40,3 px) → casa de 35,6 px, folga de 5,5 px (0,90 de uma letra), nenhum número fora da casa. Prova: medição no Chrome sem janela, 21 leituras (7 curvas × 3 proporções), impressão digital igual, 2 controles (provas/folga-faixa-depois-2-resumo.txt); catraca `npm run smoke:tv-curva-inteira` 153 ok, 0 falhas (régua da folga + controles «unidade de volta» e «letra de 12 px»); medição 7 completa sem defeito (provas/resumo-7.txt). Aprovação visual dele: NÃO VERIFICADO (ainda não viu a tela). Lição: foto do pior caso se OLHA antes de dizer «0 defeito»; régua de transbordo com tolerância não substitui medir a folga entre números.

## 2026-11-10 · CÓDIGO · .claude-exec/obra-ponto-tela-unica-20261110/provas/rodar-medicao.sh e rodar-folga.sh (régua da impressão digital) · medição carimbada «NÃO VALE» sem a tela ter mudado
- ERRO: a impressão digital contava `git status --short | wc -l` do repositório inteiro; depois que a pasta de provas entrou no git, os próprios arquivos de saída da medição mudavam a contagem (medição 8: 10 → 18 com os md5 todos iguais) e toda medição sairia «NÃO VALE».
- CORREÇÃO (commit 192b9f20f): contagem com `-- . ':(exclude).claude-exec/obra-ponto-tela-unica-20261110/provas'`. Prova: controle nos 2 roteiros — arquivo novo em provas/ → digital igual; arquivo novo em web/ → digital muda; medição 9 VALE.

## 2026-11-10 · CÓDIGO · .claude-exec/obra-ponto-tela-unica-20261110/provas/medir-folga-faixa.js (controle da folga) · controle da letra grande ficou cego com os 3 jeitos dos botões
- ERRO: o controle «letra de 16 px tem de derrubar a folga» roda na última curva pintada; com o laço dos 3 jeitos a última virou «só 5 últimas» (5–6 colunas, folga de sobra) e o controle passou a dar `acusou: False` (folga-faixa-depois-3).
- CORREÇÃO (commit 192b9f20f): repinta a última curva em «os dois» (9–10 colunas) antes de plantar. Prova: folga-faixa-depois-4 — controle 9,41 → −8,66 px, acusou True; medição VALE.

## 2026-11-11 · CONDUTA · entrega da tela do Ponto ideal (aba do Chrome dele) · recarreguei a aba errada e disse que a tela estava aberta
- ERRO: em 10/11 22h45 o abridor recarregou a aba de endereço SEM `comparar=`; ele olhava outra aba (COM `comparar=…:3`) e uma 3ª com `&curva=1`, que ficaram com o código de antes («versão totalmente desatualizada», 11/11 10h).
- CORREÇÃO: antes de entregar tela, listar as abas dele da mesma página pelo JXA (`Application("Google Chrome")`, não AppleScript — pode cair no Chrome de prova) e recarregar TODAS pelo endereço exato. Prova: abridor.log 11/11 10:15 com as 2 recargas; mesmo endereço no Chrome de prova = tela nova com os botões.

## 2026-11-11 · CÓDIGO · tests/node-smoke-tv-app-replay.mjs (leitor Swift) · smoke:tv-app quebrado pela tela única do app
- ERRO: o Cerebro.swift passou a ter `curva: CurvaInteira?` (arquivo novo CurvaInteira.swift); a catraca do replay compila o Cerebro.swift fora do app só com ArquivoReplay.swift → «cannot find type 'CurvaInteira'» (127 ok, 3 falhas) e a corrente do smoke:tv-app parou ali. Só apareceu porque a bateria INTEIRA não tinha rodado depois da mudança do Swift.
- CORREÇÃO: CurvaInteira.swift entra na lista de arquivos do leitor. Prova: node-smoke-tv-app-replay.mjs = 146 ok, 0 falhas — APROVADO. Lição: mudou tipo no Cerebro.swift → rodar `npm run smoke:tv-app` inteiro, não só a catraca da tela.

## 2026-11-11 · CONDUTA · web/command-box/curva-play-tela.js · o PLAY mudava a imagem que ele aprovou
- ERRO: duas versões seguidas do play alteraram o palco aprovado (1ª: desenho próprio em canvas, menor; 2ª: sólido recortado, marcos escondidos, relógio no lugar da escala) — ele reprovou as duas («mantenha exatamente a mesma imagem, não pode ter mudança»). Além disso, os números na barra empurravam a tela 33 px.
- CORREÇÃO: imagem intocada, só os anéis dos carros por cima, números flutuando na barra (6f0325b87). Prova: .claude-exec/provas/prova-play-imagem-igual.mjs no navegador (13 instantes × parado: geometria e letra iguais, pixels dentro da oscilação natural) + catraca node-smoke-tv-curva-play 33/0 (controles: canvas, recorte, esconder marco, números ocupando lugar → reprovam). Lição: o que ele aprovou visualmente é intocável; animar = sobrepor, nunca recortar ou trocar; provar com comparação de pixels antes de entregar.

## 2026-11-11 · CÓDIGO · web/command-box/curva-play-tela.js · números do instante do PLAY vazavam da tela da TV
- ERRO: ancorados ao lado do botão PLAY (left:100%), em 1920×1080 iam até x=2227 — a FEITA cortada e a diferença sumida pela borda (a aba corta o que passa) — e cairiam por cima de «DIA … · sem carro na pista». Achado pela janela da Apple TV lendo o código; a prova pixel a pixel só olhava a caixa da freada.
- CORREÇÃO: âncora = a linha do título; números na faixa livre acima dela, a partir da beirada do título (como no app). Prova: .claude-exec/provas/prova-play-numeros-na-tela.mjs APROVADO (101..929 px, dentro da tela, nada coberto; antes 1399..2227 = reprovaria) + catraca curva-play 42/0 (controle left:100% reprova) + prova pixel a pixel 13 instantes APROVADO. Lição: peça nova FORA da caixa se prova na TELA INTEIRA, na resolução da TV.

## 2026-11-11 · CONDUTA · _design-reference/mockup-command-box-vista-piloto.html (estudo ?estudo=ponto) · «padrão visual do Ponto ideal» entregue só como cor
- ERRO: a 1ª versão do estudo trocou só cor, caixa e fonte, com as letras nos mesmos tamanhos miúdos (5,5 a 9 px) — ele: «não vi mudança nenhuma [...] os números do lado da pista não estou conseguindo ver». O que faz o padrão do Ponto é TAMANHO: títulos ≥ ~11 px na TV, números grandes.
- CORREÇÃO: v2 com os números ao lado da pista no molde dos marcos do Ponto (26 px) e toda letra ≥ 9,5 px na TV. Prova: régua vaza2.js na tela tocando = 0 letra abaixo de 9,5 px, nenhum texto novo fora do bloco ou encavalado; sem o parâmetro, blocos iguais e pixels iguais fora da faixa animada. Lição: «padrão visual» = escala e legibilidade antes de cor; conferir com a régua de tamanho mínimo.

## 2026-11-12 · CONDUTA · publicação p1box (dist/p1box-tv sem .vercel) · deploy sem vínculo criou o projeto Vercel «p1box-tv»
- ERRO: o comando «mkdir .vercel + cp project.json + deploy» foi barrado pela trava do PROD_RELEASE_PLAN; refiz só o deploy, sem refazer o vínculo — a Vercel CLI com --yes criou o projeto novo p1box-tv (prj_K22hqLueOxGusRAKOvkb3lkgSohw, sem domínio, 2 prévias) e deixou .gitignore na pasta (régua do pacote reprovou por ele). p1box não foi tocado.
- CORREÇÃO: vínculo refeito com o project.json do p1box e conferido (cat) ANTES do deploy; .gitignore tirado; prévia conferida 122/122. Remoção do projeto p1box-tv barrada pelo filtro do Claude Code (apagar) → linha «!» entregue a ele. Lição: comando barrado = refazer o comando INTEIRO, e todo deploy do p1box começa com «cat .vercel/project.json» = p1box no mesmo comando. (11:31)
- RESOLVIDO 12/11 12h08: Flávio removeu p1box-tv (vercel project rm --confirm-name); project ls só mostra p1box; p1box.vercel.app segue dpl_3LPeg (inspect Ready, /tv/ 200).

## 2026-11-21 · CÓDIGO · ios/p1fast-tv/Sources/TelaEquipamentos.swift + tools/exportar-celta.mjs · Celta do app pastel, piso sumido e carro cortado
- ERRO: o app tomava a arte da pintura e a cor de vértice como LINEARES (a web faz pow 2.2 na arte e usa limão/verde convertidos) → verde (126,197,111) × web (31,151,43); bloom ligado; o plano shadowOnly escondia o piso 2 mm abaixo; ângulo vertical fixo cortava o carro no palco estreito (app ≈1,45; a web em TV 16:9 = 1,73 tinha o mesmo defeito).
- CORREÇÃO: arte em sRGB (imagemSrgb), vértice linear no exportador, ACES do three r128 por material sem HDR/bloom, piso renderingOrder −10 sem ler profundidade, anguloCamera()/aspectoRef 2,3 na web e no app. Prova: foto do simulador × web medida em BMP (capô 239,241,197 × 239,240,175; piso 74,88,112 × 76,89,110); catraca node-smoke-tv-equipamentos.mjs 84/84 com controles.

## 2026-11-22 · CÓDIGO · web/command-box/equipamentos-3d.js (.eq-lista/.eq-item) + ios/p1fast-tv/Sources/TelaEquipamentos.swift (lista) · lista dos equipamentos cortava os últimos
- ERRO: a lista à direita não rola e as linhas (vão 3, espaço interno 6) pediam 708 de altura para 618 de lugar (web 1920×1080) — com 14 o «Câmbio» já sumia; com o notebook (15º) sumiam «Volante» e «Câmbio»; no app o palco entrava por baixo da barra de visões (1207×909).
- CORREÇÃO: vão 2 e espaço interno 3 na web e no app (mesma fonte e desenho). Prova: Chrome de prova 15 itens sem corte em 1920×1080, 1280×720 e 1440×900; simulador lista com os 15 e palco 1207×807; catraca node-smoke-tv-equipamentos.mjs 161/161 com controle (linha de antes REPROVA). Lição: item novo em lista fixa = medir se ainda cabe, na web e no app.

## 2026-11-22 · CONDUTA · entrega da obra Equipamentos (notebook) · fechei com a aba do navegador em vez da Apple TV
- ERRO: concluí a obra abrindo só a TV do navegador (mockup 5207) e sem instalar o app na Apple TV; ele: «eu estava pedindo que você abrisse o TV Box, que está lá no Apple TV». A memória feedback_p1fast_mudanca_vale_no_navegador_e_na_appletv já mandava fechar com a instalação em Release.
- CORREÇÃO: conta do Xcode conferida (identifier), cópia limpa do 4c4f37d87, Release assinado, instalado e aberto em -visao equipamentos (processo 686 rodando, licença até 29/11 11h01). Lição: obra da TV só fecha com o app instalado e aberto na Apple TV; a aba do navegador é base, nunca a entrega.

## 2026-11-22 · CÓDIGO · ~/.claude/hooks/p1fast-app-com-chave.py · trava barrava TODO Release da Apple TV (falso alarme)
- ERRO: a trava (feita para o app do iPhone) exige SUPABASE_URL no Info.plist de qualquer bundle «p1fast»; o app da TV (com.flaviomarques.p1fast.tv) lê a chave do cerebro-tv.js empacotado — a instalação do medidor foi recusada com «SUPABASE_URL (vazio)».
- CORREÇÃO: bundle .tv agora confere a chave no cerebro-tv.js do .app (sem o arquivo, example.supabase.co ou sem anon = barrado). Backup *.bak-antes-tv-20261122. Prova: catraca provas-p1fast-app-com-chave.py 15/15 (era 10/10; +3 controles que DEVEM barrar e o Release real do medidor passa); instalação 13:07 feita.

## 2026-11-22 · CÓDIGO · .claude-exec/obra-desempenho-appletv-20261122/ler-medidor.py · espera da troca de tela contada como da tela
- ERRO: o leitor só descartava a 1ª linha de segundo com a visão nova; quando essa linha sai ANTES do aviso «troca …», a espera da troca cai na linha seguinte e entrava na conta da tela — 3 picos falsos (base replay geral pior 402 ms, cd parado geral 204 ms, e replay frenagem 264 ms).
- CORREÇÃO (ff296b3af): a 1ª linha depois do aviso «troca» também vai para a troca (e a marca se apaga se a linha da visão nova vier depois do aviso). Prova: 3 arquivos inventados — os 2 formatos dão pior 7 ms (o leitor antigo dava 270), controle com espera longe da troca segue contando (300 ms); todos os resumos refeitos. Lição: régua por segundo × evento assíncrono — testar as duas ordens de chegada.

## 2026-11-22 · CÓDIGO · ios/p1fast-tv/Sources/TelaVisoes.swift (FaixaVisoes) · Stint tampava o botão «Telemetria»
- ERRO: o QuadroStint ficava SOBREPOSTO à faixa das visões (ZStack à direita); com o 6º botão (Telemetria, 21/11) os botões centrados chegavam embaixo dele — no replay da Visão geral o botão sumia sob o Stint (foto do simulador).
- CORREÇÃO (65c312d0e): faixa em linha — botões flexíveis 120–168 + vaga FIXA de 336 para o Stint em todas as visões (botões não pulam). Prova: catraca tests/node-smoke-tv-faixa-stint.mjs 6/0 (3 controles reprovam o arranjo antigo), smoke:tv-app saída 0, arquitetura 73/0, teste XCUIRemote no simulador (Visão geral → Telemetria só com a seta, Stint à direita do último botão) TEST SUCCEEDED.
- LIÇÃO: botão novo na faixa = conferir a faixa com o Stint na Visão geral (no replay), não só a tela nova.

## 2026-11-22 · CONDUTA · chat (FT470 × FTCAN 2.0) · afirmei fato a partir do resumo de uma busca
- ERRO: escrevi ao Flávio «uma revista técnica diz que a FT470 também fala FTCAN 2.0» lendo só o resumo do buscador; o revisor abriu a fonte: a revista cita FTCAN 2.0 na parte da FT700. Mesmo erro na 1ª versão da análise («injeção por marcha», que o guia rápido não diz).
- LIÇÃO: dado de hardware que decide compra (adaptador) ou recomendação só vai ao Flávio depois de ler a fonte, não o resumo da busca. Corrigido na análise, no guia da memória e dito a ele no chat de 22/11.

## 2026-11-22 · CÓDIGO · ios/p1fast-tv/Sources/TelaMotor.swift (MostradorVision) · ponta da escala «0,7» aparecia «0.7»
- ERRO: o rótulo das pontas começava em 1,5R + 12 com R tirado de (altura − 24) / 1,5 → a linha de base caía na borda do Canvas (128) e a cauda da vírgula era cortada. 1º diagnóstico (Text(verbatim:)) foi palpite sem prova e não mudou nada (Text com String já é literal).
- CORREÇÃO: reserva 24 → 30 (R menor 4 pt). Prova: log do app (NSLog numa cópia) mostrou o texto «0,7» certo; medição de pixels antes (separador 2×3 px, sem cauda) × depois (cauda de 6 linhas); catraca tv-visoes «a linha das pontas cabe inteira» com controle (reserva 24 reprova).
- LIÇÃO: texto errado na foto → primeiro LER o texto entregue (log) e medir o desenho; só depois mexer na formatação. Canvas corta o que passa da borda sem aviso.

## 2026-11-26 22h3x · CÓDIGO · tests/node-smoke-tv-faixa-stint.mjs (contagem das abas) · catraca reprovava desde a marca comPiloto
- ERRO: a régua contava as visões casando o texto `{ id, nome, tecla }` fechando logo depois da tecla; com a marca `comPiloto: true`
  (Vision e Câmbio, obra Câmbio 26/11) contou 5 de 7 e reprovou «≥ 6» — `npm run smoke:tv-app` saía 1 e a janela anterior não viu
  (rodou só tv-cambio, tv-visoes e provar-cerebro).
- CORREÇÃO: contagem pela LISTA REAL (import de VISOES de cerebro-tv-visoes.js) + controle que confere a contagem com as entradas
  da fonte. PROVA: 7 ok/0 («com as 7 visões do cérebro os botões cabem»); foto do simulador 22:21 com as 7 abas cabendo.
- MESMA RODADA, mesmo tipo: tests/node-smoke-tv-equipamentos.mjs exigia «leitor.amostra(…); leitorEq.amostra(…);» colados e o
  leitor do câmbio entrou no meio (mesma ponte) → 212/1; régua passou a conferir a intenção (mesmo onSample) + controle «onSample
  à parte reprova» → 214/0, e a página de antes da obra também aprova. Falhas ANTIGAS no `npm run smoke` (iguais no commit
  f53b10835, não tocadas): schema-parity, tv-faixa-volta, volta-sozinha, trechos-volta, tv-lado-do-g, tv-sessao-nova; pista-unica = cópia
  _versoes/cerebro-tv.js.antes-cartao-20261111 de 11/11.
- LIÇÃO (reincide a de 09/11): mudou o registro VISOES, a página da TV ou o app = `npm run smoke` INTEIRO (item a item) antes de
  dizer pronto.
