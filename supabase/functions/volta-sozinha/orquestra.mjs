// orquestra.mjs — encanamento da função volta-sozinha (mig 0055). NENHUMA conta mora aqui: o cálculo é o
// cerebro.bundle.mjs (gerado de web/command-box/cerebro/volta-sozinha.js — casa única, docs/CONTRATO_DADOS.md §6).
// Fala com o banco SÓ pelas funções volta_sozinha_* (chave de serviço), por fetch injetável: a mesma peça roda na
// Edge Function (Deno) e na prova local (Node contra PostgREST + Postgres locais).
import VS from './cerebro.bundle.mjs';

const iso = ms => (Number.isFinite(ms) ? new Date(ms).toISOString() : null);
const ms = s => (Number.isFinite(s) ? Math.round(s * 1000) : null);

/**
 * @param {object} o
 * @param {string} o.rest   base da API REST (ex.: https://<projeto>.supabase.co/rest/v1)
 * @param {string} o.chave  chave de serviço
 * @param {Function} [o.fetch]
 */
export function criarOrquestra({ rest, chave, fetch: f = globalThis.fetch }) {
  if (!rest || !chave) throw new Error('volta-sozinha: falta endereço da API ou chave de serviço');

  async function rpc(nome, args) {
    const r = await f(`${rest}/rpc/${nome}`, {
      method: 'POST',
      headers: { apikey: chave, Authorization: `Bearer ${chave}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
    });
    const texto = await r.text();
    if (!r.ok) throw new Error(`rpc ${nome} ${r.status}: ${texto.slice(0, 400)}`);
    return texto ? JSON.parse(texto) : null;
  }

  /** Processa UMA gravação. Nunca lança: erro vira status 'erro' na tabela (o relógio tenta de novo). */
  async function processarUma(gravacao, { forcar = false } = {}) {
    const meu = await rpc('volta_sozinha_reivindicar', { p_gravacao: gravacao, p_forcar: !!forcar });
    if (!meu) return { gravacao, status: 'ocupada', motivo: 'outra chamada já está com esta gravação (ou já pronta)' };
    try {
      const linhas = await rpc('volta_sozinha_partes', { p_gravacao: gravacao });
      const r = VS.processarGravacao(gravacao, linhas);
      const resultado = {
        status: r.status, versao: VS.VERSAO, carro_id: r.carroId ?? null, time_id: null, sessao_app_id: null,
        dia: r.dia ?? null, inicio_at: iso(r.inicioMs), n_voltas: null, melhor_ms: null, ideal_ms: null,
        pacote: r.pacote ?? null, saida: r.saida ?? null, resumo_dia: null, voltas: [], reescrever: [],
      };
      let jaGravadas = 0;
      if (r.status === 'pronta') {
        // item 3 (mig 0057): o banco escolhe sessão e dia pelo início na HORA DO GPS que a conta calculou — o meta
        // traz o relógio do notebook (05/11: Windows 5 d atrás = «sem-sessao» e resumo do dia de outro dia)
        const ctx = await rpc('volta_sozinha_contexto', { p_gravacao: gravacao, p_inicio_ms: Number.isFinite(r.inicioMs) ? r.inicioMs : null });
        const timeId = ctx && ctx.carro ? ctx.carro.time_id : null;
        resultado.time_id = timeId;
        resultado.n_voltas = r.pacote.voltas.length;
        resultado.melhor_ms = r.saida && r.saida.melhor ? ms(r.saida.melhor.tempoS) : null;
        resultado.ideal_ms = r.saida ? ms(r.saida.idealS) : null;
        resultado.resumo_dia = VS.resumoDoDia([...((ctx && ctx.pacotesDoDia) || []), r.pacote]);
        const sessao = timeId
          ? VS.escolherSessaoDoApp({ inicioMs: r.inicioMs, carroId: r.carroId, timeId }, ctx.candidatas) : null;
        if (sessao) {
          const existentes = (ctx.voltas || []).filter(v => v.sessao_id === sessao.id);
          // gravações da MESMA sessão do app = as que a tabela volta_sozinha já casou com ela (contexto da 0056)
          const sessaoDe = (ctx && ctx.sessaoDasGravacoes) || {};
          const pacotesDaSessao = [...((ctx && ctx.pacotesDoDia) || [])
            .filter(p => p && p.gravacao !== gravacao && sessaoDe[p.gravacao] === sessao.id), r.pacote];
          const calc = VS.ondePerdeuDaSessao(pacotesDaSessao);
          const lv = VS.linhasDeVoltas({ gravacao, pacote: r.pacote, sessao, existentes, calc });
          resultado.sessao_app_id = sessao.id;
          resultado.voltas = lv.inserir;
          resultado.reescrever = VS.reescreverDaSessao({ calc, gravacao, sessao, existentes });
          jaGravadas = lv.jaGravadas;
        } else {
          resultado.status = 'sem-sessao';   // calculada e guardada aqui; sem sessão do app não se inventa volta
        }
      }
      const g = await rpc('volta_sozinha_gravar', { p_gravacao: gravacao, p_resultado: resultado });
      return { gravacao, status: resultado.status, voltas: resultado.n_voltas ?? 0, jaGravadasAoVivo: jaGravadas,
        sessao: resultado.sessao_app_id, melhorMs: resultado.melhor_ms, idealDiaS: resultado.resumo_dia?.idealS ?? null, ...g };
    } catch (e) {
      const erro = String((e && e.message) || e);
      try { await rpc('volta_sozinha_falhou', { p_gravacao: gravacao, p_erro: String((e && e.stack) || erro) }); } catch { /* fica 'processando'; o relógio retoma em 10 min */ }
      return { gravacao, status: 'erro', erro };
    }
  }

  /** Processa as gravações pendentes (mais antiga primeiro), uma por vez. */
  async function processarPendentes({ limite = 1 } = {}) {
    const pend = (await rpc('volta_sozinha_pendentes', { p_limite: limite })) || [];
    const resultados = [];
    for (const p of pend) resultados.push(await processarUma(p.gravacao));
    return { pendentes: pend.length, resultados };
  }

  return { rpc, processarUma, processarPendentes };
}
