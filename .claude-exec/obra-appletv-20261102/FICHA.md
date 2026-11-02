# OBRA — App nativo da Apple TV (tvOS) para a TV do box · aberta 02/11/2026 ~18h50

Pedido dele (02/11): "na TV Box, nós precisamos de um aplicativo rodando lá, no Apple TV, não pode ser [...] página web
[...] nós sempre vamos usar esse Apple TV que está aqui" → recomendação aceita ("vamos fazer isso").
Janela: «P1FAST - app da Apple TV» · território p1fast-appletv: ios/p1fast-tv, docs/ARQUITETURA_DEFINITIVA.md, esta pasta.

## Fatos de partida (conferidos 02/11)
- Apple TV «Apple Cinema (4)» = AppleTV6,2 (Apple TV 4K 1ª ger.), tvOS 26.6.1 (dns-sd _airplay).
- Xcode 26.4.1, kit tvOS 26.4: SEM WebKit (não dá para embrulhar a página), COM JavaScriptCore/SwiftUI/AVKit.
- supabase-swift: .tvOS(.v16) ok · daily-client-ios: só iOS (vídeo = outro caminho, etapa 3).
- Cérebro da TV (web/command-box/cerebro/*.js + dependências): 0 referência a página → roda no JavaScriptCore.
- Assinatura: Personal Team grátis K3MU9U9952 (perfil vale 7 dias). Definitivo = conta paga (decisão/ação DELE).
- Canal: Supabase Realtime broadcast `cockpit-bubi-*`, evento 'gps' em lote (web/cockpit/cloud-bridge.js).
  Teste = cockpit-bubi-dev-appletv (emissor-sabado.mjs). Produção = cockpit-bubi-live (o app só OUVE).

## Arquitetura
canal ao vivo (Swift, supabase-swift) → payload 'gps' → JavaScriptCore: pontosDoGps + filtro de repetidos +
criarCerebroGpsTv().feedGps (o MESMO código da TV web, empacotado por esbuild a partir da fonte) → snapshot JSON
→ SwiftUI desenha. O cérebro NÃO é copiado à mão: o pacote JS nasce da fonte a cada build (tools/empacotar-cerebro.mjs).

## Etapas
1. Esqueleto: pista + carro + velocidade + volta/tempo/última/melhor + selo AO VIVO/SEM SINAL, no simulador e na TV.
2. Tela completa igual à web (curvas, Δ, gráfico da volta, referência).
3. Vídeo (sem Daily no tvOS).
4. Documento de arquitetura: Fire TV (16/06) → Apple TV (decisão dele 02/11).

## Estado
