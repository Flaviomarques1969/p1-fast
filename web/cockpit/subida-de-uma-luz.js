// SubidaDeUmaLuz — porte FIEL da classe SubidaDeUmaLuz do notebook
// (windows/cockpit/P1Fast.Cockpit.Domain/ContagemFreio.cs, 06/12/2026), trazido ao cockpit web em 07/12/2026
// (painel p1fast-retrovisor-melhorias-1058, item «mesmas regras no cockpit web/iPhone»).
// Flávio 06/12: «piscou um, piscou outro [...] para não ser de repente». A luz do freio só SOBE uma de cada vez, no máximo
// uma a cada PASSO_MIN_MS (relógio do GPS, ms); descer e piscar passam na hora. Relógio que volta (replay em loop) recomeça.
// Puro: sem relógio próprio, sem DOM. Prova: tests/node-smoke-subida-de-uma-luz.mjs (mesmos casos do AuditoriaNoite0612Tests).
export const PASSO_MIN_MS = 200;

export function criarSubidaDeUmaLuz(passoMinMs = PASSO_MIN_MS) {
  let mostrado = 0;
  let tSubida = -Infinity;
  return {
    /** alvo = luzes pedidas (0..9) e se é o pisca do ponto; tMs = hora do GPS. Devolve o que a tela mostra. */
    limitar(lit, flash, tMs) {
      if (!Number.isFinite(tMs) || tMs < tSubida) tSubida = -Infinity;   // relógio voltou (replay em loop)
      if (flash || lit <= mostrado) { mostrado = lit; return { lit, flash: !!flash }; }
      if (mostrado === 0 || tMs - tSubida >= passoMinMs) { mostrado++; tSubida = tMs; }
      return { lit: mostrado, flash: false };
    },
    zerar() { mostrado = 0; tSubida = -Infinity; },
  };
}
