# Desempenho do app da TV na Apple TV — levantamento do CÓDIGO (22/11, só leitura; agente de leitura)
Pedido dele (22/11 ~11h3x): «faça uma avaliação profunda no desempenho da aplicação do tv box no apple tv. a navegação está
muito lenta». Apple TV do box = AppleTV6,2 (A10X, 2017), tvOS 26.6.1. Itens marcados (inf.) = inferência, falta medir.
Caminhos relativos a ios/p1fast-tv/Sources/.
1. ModeloTV avisa a tela inteira ≥10×/s: Timer 0,1 s (ModeloTV.swift:185) grava quadro/posicao/blocos/mapaExtra sem comparar
   (Quadro, Blocos, MapaExtra, Posicao não são Equatable, Cerebro.swift:12); `mensagens += 1` (:176/:180) ninguém lê (TelaTV não
   é criada). Observam o ModeloTV inteiro: TelaRaiz (TelaVisoes:12), PilulasVisoes (:146), FaixaVisoes (:191), BotaoDoSelo
   (TelaReplay:123), BarraDoReplay (:146), TelaGeral (:121), TelaInicio (:26) → a visão aberta é refeita a cada tique (inf.).
2. Visão geral: o Canvas do mapa (TelaGeral:769) redesenha a maquete (3 desfoques, 10 fatias, grão; :985-1015) + rastro
   (~1.350 pontos/volta, inf.) a cada quadro, apesar do comentário em :778.
3. Animações quadro a quadro na Visão geral (60 Hz enquanto o carro anda): PisoCorrendo 360 grãos (TelaGeral:1416), carro e
   fantasma (:1097, :1112), bolinha (:780); às vezes: trecho dourado (:773), troféu (:1226), chuva com sombra por gota (:381).
4. Equipamentos: CADisplayLink 60 Hz (TelaEquipamentos:827); a 30 Hz grava `projetados` (:970) e `placas` (:1058) → a tela
   inteira re-renderiza 30×/s; arrumarPlacas a 30 Hz (:1018-1069: 30 medições de texto, JSON, chamada ao JS, decode, 59 pontos);
   rastro G recriado por quadro (:912); SceneKit rendersContinuously + MSAA 4x (:1122-1125), sombra 2048/8 amostras (:519-524).
5. Timer 10 Hz chama o cérebro JS e decodifica na thread principal (ModeloTV:205-246; JSContext @MainActor, Cerebro:700,
   decode síncrono :859-861); cada porta refaz snapshot() do zero (tools/entrada-cerebro.js:252, 405-409): até 4 por tique;
   roda até na tela inicial (visao começa "geral", :71). Replay já faz em fila de fundo (ArquivoReplay:174, :369) = molde.
6. Cada mensagem do canal passa pelo cérebro na thread principal (CanalAoVivo:71 → ModeloTV:175).
7. `freadas` pedido e publicado sem tela que use (ModeloTV:213-215); pode virar 10 chamadas/s (inf.).
8. FOCO ANDANDO: na Frenagem, foco numa volta → pedirVolta → curvaComVolta síncrono (TelaFrenagem:123-131 → ModeloTV:384-401)
   a cada passo do foco. Faixa/pílulas das visões: baratas (TelaVisoes:173/:219).
9. Tela inicial: corpo roda 10×/s; 5 cartões com .ultraThinMaterial + 2 sombras raio 30 (TelaInicio:191-207).
10. Botões da faixa das visões: 2 sombras cada, re-render 10×/s (TelaVisoes:241-242).
11. Troca de visão: lerVisao síncrono no botão (ModeloTV:198-202); 1ª abertura de Equipamentos monta 3 MB do Celta na thread
    principal (TelaEquipamentos:169, 262-300); transição .opacity 0,3 s desenha as duas árvores juntas (P1FastTVApp:28/42/45).
12. Menores: selo «SEM SINAL HÁ X s» muda a largura todo segundo (TelaVisoes:95-96); Timer.publish dentro do body
    (TelaVisoes:340, TelaGeral:1184); LiveKit decodificando em qualquer tela (VideoAoVivo; inf.: disputa os 3 núcleos).
Por onde começar (proposta do levantamento): itens 1 e 5 (separar o ModeloTV; cérebro fora da thread principal); depois 4
(Equipamentos) e 8 (Frenagem).
FALTA: MEDIR no aparelho antes de concluir (medir.sh: Time Profiler 20 s por visão, modos parado e replay real 31/10 11h19).
