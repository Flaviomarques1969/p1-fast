#!/usr/bin/env node
// gerar-migration-pista-nuvem.mjs — escreve a migration que põe na NUVEM (public.track_segments) a entrada e a saída
// de cada curva EXATAMENTE como estão na casa única da pista. Pista única (Flávio, 07/11/2026): "tudo tem que estar
// num componente só, que todas as telas consultam". Quem lê a nuvem: cockpit web do notebook (web/cockpit/segments-loader.js
// → main.js / main-t3000.js) e a descida do celular (catálogo global no pull).
//
// Régua nasce da fonte: a lista de curvas sai da casa; nenhum id ou coordenada é digitado aqui.
// O que muda na linha: só as chaves entrada_line_gps e saida_line_gps de geometria (merge jsonb ||) + a chave
// entrada_origem (de onde veio). nome, ordem, apice_modo, apice_regra, origem, aprovado_em, barra_largura_m ficam.
// A migration recusa (raise) se alguma curva da casa não existir no banco — não cria linha nova, não apaga nada.
//
// Uso:  node tools/gerar-migration-pista-nuvem.mjs            → grava supabase/migrations/0058_pista_unica_entradas_da_casa.sql
//       node tools/gerar-migration-pista-nuvem.mjs --conferir → só compara com o arquivo gravado (saída 1 se diferente)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { CASA_PISTA } from './gerar-entradas-pista.mjs';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
export const MIGRATION_PISTA_NUVEM = 'supabase/migrations/0058_pista_unica_entradas_da_casa.sql';

const sql = (s) => `'${String(s).replace(/'/g, "''")}'`;

/** Monta o texto da migration a partir da casa (objeto lido do JSON). Pura. */
export function montarMigration(casa, caminhoCasa = CASA_PISTA) {
  const trechos = casa.trechos;
  if (!Array.isArray(trechos) || trechos.length === 0) throw new Error('casa sem trechos');
  for (const t of trechos) {
    for (const k of ['id', 'nome', 'entrada_line_gps', 'saida_line_gps'])
      if (t[k] == null) throw new Error(`casa: curva ${t.nome || t.id} sem ${k}`);
  }
  const ids = trechos.map(t => sql(t.id)).join(', ');
  const linhas = [];
  linhas.push(`-- ${MIGRATION_PISTA_NUVEM.split('/').pop()}`);
  linhas.push('-- GERADO por tools/gerar-migration-pista-nuvem.mjs — NÃO EDITAR À MÃO.');
  linhas.push(`-- Fonte: ${caminhoCasa} (a casa única da pista; salvo_em ${casa.salvo_em}).`);
  linhas.push(`-- Origem das entradas: ${casa.origem}`);
  linhas.push('-- PISTA ÚNICA (Flávio, 07/11/2026): a nuvem passa a ter a MESMA entrada e saída de cada curva que a casa.');
  linhas.push('-- Muda só geometria.entrada_line_gps, geometria.saida_line_gps e geometria.entrada_origem (merge ||);');
  linhas.push('-- nome, ordem, ápice calculado e demais chaves ficam. Não cria nem apaga linha. Supera a 0030 (27/05).');
  linhas.push('');
  linhas.push('do $$');
  linhas.push('declare faltam int;');
  linhas.push('begin');
  linhas.push(`  select ${trechos.length} - count(*) into faltam from public.track_segments where id in (${ids});`);
  linhas.push(`  if faltam <> 0 then raise exception 'pista única: % curva(s) da casa não existem em track_segments', faltam; end if;`);
  linhas.push('end $$;');
  linhas.push('');
  for (const t of trechos) {
    const pedaco = { entrada_line_gps: t.entrada_line_gps, saida_line_gps: t.saida_line_gps, entrada_origem: 'casa-unica-pista-2026-11-07' };
    linhas.push(`-- ${t.nome}`);
    linhas.push('UPDATE public.track_segments');
    linhas.push(`   SET geometria = coalesce(geometria, '{}'::jsonb) || ${sql(JSON.stringify(pedaco))}::jsonb`);
    linhas.push(` WHERE id = ${sql(t.id)};`);
    linhas.push('');
  }
  return linhas.join('\n');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const casa = JSON.parse(readFileSync(join(RAIZ, CASA_PISTA), 'utf8'));
  const texto = montarMigration(casa);
  const destino = join(RAIZ, MIGRATION_PISTA_NUVEM);
  if (process.argv.includes('--conferir')) {
    const igual = existsSync(destino) && readFileSync(destino, 'utf8') === texto;
    console.log(igual ? `em dia: ${MIGRATION_PISTA_NUVEM}` : `DESATUALIZADA: ${MIGRATION_PISTA_NUVEM} (rode node tools/gerar-migration-pista-nuvem.mjs)`);
    process.exit(igual ? 0 : 1);
  }
  writeFileSync(destino, texto);
  console.log(`gravado ${MIGRATION_PISTA_NUVEM} (${casa.trechos.length} curvas da casa)`);
}
