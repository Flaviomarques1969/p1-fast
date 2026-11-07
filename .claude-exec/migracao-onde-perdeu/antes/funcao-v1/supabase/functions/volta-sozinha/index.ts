// ═══════════════════════════════════════════════════════════
// supabase/functions/volta-sozinha — a volta calculada sozinha na nuvem (mig 0055, 31/10/2026)
// ═══════════════════════════════════════════════════════════
// Quem chama: o relógio do banco (pg_cron → volta_sozinha_disparar → pg_net), só quando há gravação nova COMPLETA em
// sessao_dumps. Sem corpo (ou { origem }) = processa a(s) pendente(s), mais antiga primeiro.
// { gravacao, forcar } = reprocessar UMA gravação — só com a chave de serviço no Authorization.
// Deploy sem verificação de JWT (o relógio não carrega chave): sem a chave de serviço, a função só faz o que o
// relógio faria — processar pendente, uma por chamada; o banco garante uma chamada por gravação (reivindicar).
// Toda a conta mora em cerebro.bundle.mjs (gerado; ver orquestra.mjs).
import { criarOrquestra } from "./orquestra.mjs";

const URL_PROJETO = Deno.env.get("SUPABASE_URL") ?? "";
const CHAVE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
// Só a prova local muda isto (PostgREST local não fica atrás de /rest/v1).
const REST = Deno.env.get("VOLTA_SOZINHA_REST") ?? `${URL_PROJETO}/rest/v1`;

const resposta = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return resposta({ erro: "use POST" }, 405);
  if (!CHAVE) return resposta({ erro: "função sem chave de serviço" }, 500);
  // deno-lint-ignore no-explicit-any
  let corpo: any = {};
  try { corpo = await req.json(); } catch { corpo = {}; }
  const servico = (req.headers.get("Authorization") ?? "") === `Bearer ${CHAVE}`;
  const o = criarOrquestra({ rest: REST, chave: CHAVE });
  try {
    if (corpo && corpo.gravacao) {
      if (!servico) return resposta({ erro: "reprocessar uma gravação exige a chave de serviço" }, 403);
      return resposta(await o.processarUma(String(corpo.gravacao), { forcar: !!corpo.forcar }));
    }
    const limite = servico ? Math.min(Math.max(Number(corpo?.limite) || 1, 1), 5) : 1;
    return resposta(await o.processarPendentes({ limite }));
  } catch (e) {
    return resposta({ erro: String((e as Error)?.message ?? e) }, 500);
  }
});
