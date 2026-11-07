# Inventário web/cockpit + Command Box + src + tools + docs (levantamento de agente Explore, 27/10/2026)
# NÃO conferido linha a linha por mim — conferir caminho:linha antes de citar ao Flávio.

- NENHUMA tela usa força G do RaceBox em conta. accelXg/Yg/Zg do canal vêm da INJEÇÃO (web/cockpit/t3000-usb-parser.js:158-161).
  Toda "freada" = queda de velocidade do GPS (limiar 0,5 g em trecho-detector.js:119, re-etiquetar-passagens-offline.js).
- Cockpit web (protótipo/spec; produção é o .exe — docs/COCKPIT_FONTE_DA_VERDADE.md): index-t3000/main-t3000.js liga ao GPS ao vivo:
  trecho-detector (entrada/freada/ápice), live-data-bridge (bolinha ≤2 m, Vmin), delta-calculator (vs melhores_passagens_trecho),
  coreografia-volta, oportunidade-trecho, trail-cockpit-motor (alvo de freio em metros, "física GPS"), classificador-trecho (g lateral pelo raio, "não confiável a 1 Hz").
  cockpit-volta-real.html (painel APROVADO) = só replay fixtures/volta-real-pista-24-05.json; delta lá compara com a passagem ANTERIOR.
  coach-zoom-live (ghost + gap contínuo) = só replay/fixture.
- Command Box (vista piloto, _design-reference/mockup-command-box-vista-piloto.html): velocímetro ao vivo (evento gps) ou volta 23/05 4×;
  posição/bolinha no mapa: código pronto, bloco "mapa" marcado "aguardando ligação" (:8001); ghost/delta no mapa = fictício (liveDelta=0 :8031);
  frenagem/passagem/Vmin/P1 Coach por curva = fixture de 56 passagens reais 23-24/05 (~1 Hz), não ao vivo;
  plano de stint/fechar volta = cerebro-vivo.js (tempo pela injeção, GPS redundância); comparar voltas (mockup-command-box-comparar-voltas.html) ao vivo pelo canal.
- Corte de volta: cockpit = ChegadaDetector (linha da tabela marcos, 5 s mín) → grava em voltas (voltas-persister.js:67); box = chegada-gps.js com marco FIXO no código (:8369);
  BoxDetector pit-in/out (migração 0032). Filtro do Command Box usa hacc mas o canal manda accM → filtro de precisão nunca atua (cerebro-vivo.js:64-67).
- Curvas: 8 em _design-reference/BARRAS-BRASILIA-FLAVIO-APROVADO-2026-05-27.json → migração 0030 (track_segments.geometria).
- Canal cockpit-bubi-live (web/cockpit/cloud-bridge.js): sample 5 Hz (injeção, inclui accelXg da injeção), gps ~25 Hz {lat,lng,kmh,numSV,fix,accM,tWall} SEM G,
  evento (volta/trecho/delta), posicao (nuvem-posicao.mjs), painel. Docs PADRAO_CENTRAL_DADOS_AO_VIVO.md:170,181 desatualizados.
- Planejado sem código: 3 setores (ADR-006); MS-14 reta/volta ótima/ghost; MS-13.6 Vmin georreferenciado; IMU do RaceBox
  (docs/hardware/RACEBOX_INTEGRATION_SPEC.md: fases de curva, sub/sobresterço, frenagem inferida); círculo de aderência L102
  (docs/domain/P1_COACH_LEARNING.md); V-010/V-011 yaw×lateral×raio (src/telemetry/cross-validation.js existe, sem tela);
  fase térmica por IMU/GPS (MS-15.1); configurador de pista; marco de chegada por layout; posição hospedada na nuvem.
