// curvas-da-casa.mjs — PISTA ÚNICA, 5ª peça (Flávio, painel p1fast-semente-iphone-1359, 07/11/2026 14h03: "B — alinhar
// AGORA": a lista de curvas do iPhone sai da casa). Módulo PURO: a casa (BARRAS aprovado) entra; saem as 8 curvas na
// ORDEM DA VOLTA (posição no traçado, a mesma conta da TV: montarTrechosDaVolta via criarCerebroGpsTv, todas as curvas
// contadas, inclusive a de pé embaixo) e os dois textos gerados (JS e Swift) que o app do iPhone e o seed web importam.
// O campo "ordem" da casa é de CADASTRO, não da volta — por isso a ordem nasce do traçado, nunca dele.
// Quem escreve os arquivos: tools/gerar-trechos-brasilia.mjs. Quem confere: tests/node-smoke-curvas-da-casa.mjs.
import { criarCerebroGpsTv } from '../web/command-box/cerebro/cerebro-gps-tv.js';

export const SAIDA_CURVAS_JS = 'src/domain/curvas-da-casa-brasilia.js';
export const SAIDA_CURVAS_SWIFT = 'ios/p1fast-core/Sources/P1FastCore/CurvasDaCasaBrasilia.swift';

/** Curvas da casa na ordem da volta. Cadastro que não fecha = erro (nunca uma lista pela metade). */
export function curvasNaOrdemDaVolta(trechos) {
  if (!Array.isArray(trechos) || !trechos.length) throw new Error('casa sem trechos');
  const nomes = new Set(trechos.map(t => t.nome));
  if (nomes.size !== trechos.length) throw new Error('casa com nome de curva repetido');
  const S = criarCerebroGpsTv({ trechos, tipoPorCurva: {} }).snapshot();
  if (S.trechos.erro) throw new Error('casa não fecha no traçado: ' + S.trechos.erro);
  const naVolta = S.trechos.lista.filter(t => t.tipo === 'curva');
  if (naVolta.length !== trechos.length) throw new Error(`traçado achou ${naVolta.length} curvas, a casa tem ${trechos.length}`);
  return naVolta.map((c, i) => {
    const t = trechos.find(x => x.nome === c.nome);
    return { id: t.id, nome: t.nome, ordemNaVolta: i + 1,
      entrada_line_gps: t.entrada_line_gps, apice_gps: t.apice_gps, saida_line_gps: t.saida_line_gps };
  });
}

const sp = (p) => `.init(lat: ${p.lat}, lng: ${p.lng})`;
const sl = (l) => `.init(a: ${sp(l.a)}, b: ${sp(l.b)})`;

/** Os dois textos gerados. Pura: a prova chama com a casa mexida e compara com o arquivo. */
export function gerarCurvasDaCasa(casaJson, fonte) {
  const curvas = curvasNaOrdemDaVolta(casaJson.trechos);
  const js = `// curvas-da-casa-brasilia.js — GERADO por tools/gerar-trechos-brasilia.mjs. NÃO editar à mão.
// Fonte: ${fonte} (a casa única da pista). As 8 curvas na ORDEM DA VOLTA (posição no traçado).
// Quem lê: src/domain/seed-tracks.js (nome e ordem das curvas). Catraca: tests/node-smoke-curvas-da-casa.mjs.
export const FONTE_CURVAS_DA_CASA = ${JSON.stringify(fonte)};
export const CURVAS_DA_CASA_BRASILIA = ${JSON.stringify(curvas, null, 1)};
`;
  const linhas = curvas.map(c => `        .init(id: ${JSON.stringify(c.id)}, nome: ${JSON.stringify(c.nome)}, ordemNaVolta: ${c.ordemNaVolta},
              entrada: ${sl(c.entrada_line_gps)},
              apice: ${sp(c.apice_gps)},
              saida: ${sl(c.saida_line_gps)}),`).join('\n');
  const swift = `// CurvasDaCasaBrasilia.swift — GERADO por tools/gerar-trechos-brasilia.mjs. NÃO editar à mão.
// Fonte: ${fonte} (a casa única da pista). As 8 curvas na ORDEM DA VOLTA (posição no traçado).
// Quem lê: SeedBrasilia.swift (nome e ordem das curvas do iPhone). Catraca: tests/node-smoke-curvas-da-casa.mjs.

import Foundation

public enum CurvasDaCasaBrasilia {
    public struct Ponto: Sendable, Equatable { public let lat: Double; public let lng: Double }
    public struct Linha: Sendable, Equatable { public let a: Ponto; public let b: Ponto }
    public struct Curva: Sendable, Equatable {
        public let id: String
        public let nome: String
        public let ordemNaVolta: Int
        public let entrada: Linha
        public let apice: Ponto
        public let saida: Linha
    }

    public static let fonte = ${JSON.stringify(fonte)}

    public static let curvas: [Curva] = [
${linhas}
    ]

    public static func curva(id: String) -> Curva? { curvas.first { $0.id == id } }
}
`;
  return { curvas, js, swift };
}
