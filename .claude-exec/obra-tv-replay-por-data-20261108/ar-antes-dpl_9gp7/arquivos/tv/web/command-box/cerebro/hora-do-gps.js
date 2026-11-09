// hora-do-gps.js — em que hora cada linha da gravação aconteceu, pelo relógio do PRÓPRIO GPS.
//
// Item 3 da fila da arquitetura (06/11/2026, «relógio do GPS em tudo»). Até aqui a gravação do notebook
// carimbava cada linha com a hora da ESCRITA no disco (TWall = relógio do Windows): quadros de uma mesma
// rajada do Bluetooth colavam no mesmo milissegundo (em 10 s reais de 31/10, 222 de 249 pares com pico de
// velocidade falso) e, com o relógio do Windows errado (5 d 4 h atrás em 05/11), a gravação saía com a data
// errada. O quadro do RaceBox traz a data/hora UTC do próprio GPS (offsets 4..11 e nano @16 do payload),
// válida em 38.318 de 38.318 pontos de 31/10.
//
// Duas épocas de gravação, uma regra para cada (fonte da verdade = a própria gravação):
//  • NOVA (tem o evento 'relogio' que o gravador do notebook escreve desde o item 3): TWall já está na hora
//    do GPS. diferencaMs (notebook → GPS) do evento serve para o que nasceu no relógio do notebook — o vídeo.
//    Se a sessão abriu antes do 1º quadro com UTC (motor ligado antes do GPS), o 1º evento diz fonte
//    'notebook' e as linhas até o 1º evento 'gps' (pela ordem Seq) estão no relógio do notebook: somam a
//    1ª diferença aprendida (a mesma que o gravador usa para corrigir o início no fechamento).
//  • ANTIGA (sem o evento): ponto com RawHex de UTC válida = essa UTC; o resto (ponto sem UTC, vídeo) = TWall
//    + o desvio da sessão (mediana de UTC − TWall dos pontos que têm as duas). Sem nenhuma UTC: TWall puro.
// Peça pura: só lê as linhas, não abre conexão, não guarda estado.

const OFFSET_PAYLOAD = 6;            // B5 62 classe id len(2) → payload
const VALIDADE_OK = 0x07;            // data válida + hora válida + hora resolvida (mesma regra do C#)
const CONFIRMACAO_DISPONIVEL = 0x20; // byte @22 bit 5: o aparelho sabe dizer se confirmou data/hora
const DATA_HORA_CONFIRMADAS = 0xc0;  // byte @22 bits 6-7: data E hora confirmadas (31/10: 0xEA/0xFA em 38.318/38.318)

function num(v) { return typeof v === 'number' && Number.isFinite(v) ? v : null; }
function byteDe(hex, i) { const b = parseInt(hex.substr(i * 2, 2), 16); return Number.isNaN(b) ? null : b; }

/** Data/hora UTC (epoch ms) do quadro UBX inteiro em hexa (RawHex do gravador), ou null. Com a confirmação
 *  disponível (@22 bit 5) exige data e hora confirmadas — protege da hora só do relógio interno num início a frio;
 *  sem o bit 5 vale a validade @11 (mesma regra do C# RaceBoxUbxParser.UtcDoQuadro). */
export function utcDoRawHex(hex) {
  if (typeof hex !== 'string' || hex.length < (OFFSET_PAYLOAD + 23) * 2) return null;
  const o = OFFSET_PAYLOAD;
  const b = k => byteDe(hex, o + k);
  if (byteDe(hex, 0) !== 0xb5 || byteDe(hex, 1) !== 0x62) return null;
  const val = b(11);
  if (val == null || (val & VALIDADE_OK) !== VALIDADE_OK) return null;
  const conf = b(22);
  if (conf == null || ((conf & CONFIRMACAO_DISPONIVEL) && (conf & DATA_HORA_CONFIRMADAS) !== DATA_HORA_CONFIRMADAS)) return null;
  const ano = b(4) | (b(5) << 8), mes = b(6), dia = b(7), h = b(8), mi = b(9), s = b(10);
  let nano = (b(16) | (b(17) << 8) | (b(18) << 16) | (b(19) << 24));   // int32 com sinal (<<24 já dá o sinal)
  if ([ano, mes, dia, h, mi, s].some(x => x == null || Number.isNaN(x))) return null;
  if (ano < 2020 || ano > 2100 || mes < 1 || mes > 12 || dia < 1 || dia > 31 || h > 23 || mi > 59 || s > 59) return null;
  if (nano < -1e9 || nano > 1e9) return null;
  const diasNoMes = new Date(Date.UTC(ano, mes, 0)).getUTCDate();
  if (dia > diasNoMes) return null;
  const r = nano / 1e6;
  return Date.UTC(ano, mes - 1, dia, h, mi, s) + (r >= 0 ? Math.floor(r + 0.5) : -Math.floor(-r + 0.5));
}

function tipoDe(l) { return l && (l.Tipo ?? l.tipo); }
function twallDe(l) { return l ? num(l.TWall ?? l.tWall ?? (l.Dados && l.Dados.tWall)) : null; }
function eventoRelogio(l) {
  if (!l || tipoDe(l) !== 'evento') return null;
  const d = l.Dados && typeof l.Dados === 'object' ? l.Dados : null;
  return d && d.nome === 'relogio' && d.dados && typeof d.dados === 'object' ? d.dados : null;
}

/**
 * Relógio da gravação inteira.
 * → { epoca: 'nova'|'antiga', fonte: 'gps'|'notebook', difMs, pontosComUtc, seqGps? }
 *   difMs = quanto somar a um carimbo do relógio do notebook (vídeo; na antiga, ponto sem UTC) para cair
 *   na hora do GPS (null = não se sabe; tratar como 0).
 *   seqGps (só na nova que abriu no relógio do notebook) = Seq do 1º evento 'gps'; linha com Seq menor soma difMs.
 */
export function relogioDaGravacao(linhas) {
  let ev = null, seqGps = null, abriuNoNotebook = false, viuEvento = false;
  const difs = [];
  for (const l of linhas || []) {
    const e = eventoRelogio(l);
    if (e && !viuEvento) { viuEvento = true; abriuNoNotebook = e.fonte !== 'gps'; }
    if (e && !ev && e.fonte === 'gps' && num(e.diferencaMs) != null) { ev = e; seqGps = num(l.Seq); }
    if (tipoDe(l) === 'gps' && l.RawHex) {
      const u = utcDoRawHex(l.RawHex), t = twallDe(l);
      if (u != null && t != null) difs.push(u - t);
    }
  }
  if (viuEvento) {
    return { epoca: 'nova', fonte: ev ? 'gps' : 'notebook', difMs: ev ? num(ev.diferencaMs) : null, pontosComUtc: difs.length,
      seqGps: ev && abriuNoNotebook ? seqGps : null };
  }
  if (!difs.length) return { epoca: 'antiga', fonte: 'notebook', difMs: null, pontosComUtc: 0 };
  difs.sort((a, b) => a - b);
  const m = difs.length >> 1;
  const med = difs.length % 2 ? difs[m] : Math.round((difs[m - 1] + difs[m]) / 2);
  return { epoca: 'antiga', fonte: 'gps', difMs: med, pontosComUtc: difs.length };
}

/** Hora (epoch ms, relógio do GPS) de UMA linha, dado o relógio da gravação. null = sem carimbo. */
export function horaDaLinha(l, rel) {
  const t = twallDe(l);
  if (!rel) return t;
  if (rel.epoca === 'nova') {                                 // a gravação nova já grava na hora do GPS…
    const s = l ? num(l.Seq) : null;                          // …menos o trecho antes do 1º quadro com UTC
    return t != null && rel.seqGps != null && s != null && s < rel.seqGps ? t + (rel.difMs || 0) : t;
  }
  if (tipoDe(l) === 'gps' && l.RawHex) { const u = utcDoRawHex(l.RawHex); if (u != null) return u; }
  return t == null ? null : t + (rel.difMs || 0);
}

/** A linha traz o carimbo da GRAVAÇÃO do notebook (TWall do .jsonl)? Só a forma — não lê a hora. Usado pela trava
 *  da página da volta ao vivo (motivoPontoFora): ponto assim é linha de arquivo, não ponto do canal. */
export function temCarimboDaGravacao(l) {
  return !!l && typeof l === 'object' && l.TWall != null;
}

/** Início de um arquivo carimbado no relógio do notebook (vídeo: -t<ms>) → hora do GPS. */
export function doNotebookParaGps(ms, rel) {
  const n = num(ms);
  return n == null ? null : n + ((rel && rel.difMs) || 0);
}

export default { utcDoRawHex, relogioDaGravacao, horaDaLinha, doNotebookParaGps, temCarimboDaGravacao };
