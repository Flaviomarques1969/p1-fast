// ═══════════════════════════════════════════════════════════
// Migrations — schema v1 (espelho de supabase/migrations/0001_initial.sql)
// ═══════════════════════════════════════════════════════════
// Mapeamento de tipos Postgres → SQLite:
//   uuid          → TEXT
//   text          → TEXT
//   timestamptz   → INTEGER (epoch ms — uniformiza com t/t_mono)
//   date          → INTEGER (epoch ms à meia-noite UTC)
//   jsonb         → TEXT (JSON serializado pelo caller)
//   integer       → INTEGER
//   bigint        → INTEGER
//   numeric       → REAL
//   boolean       → INTEGER (0/1)
//   bigserial     → INTEGER PRIMARY KEY AUTOINCREMENT
//
// Coluna `synced_at INTEGER NULL` em TODAS as tabelas exceto
// telemetry_samples (ADR-014). RLS do Postgres não tem equivalente local
// (sandbox do device é por usuário). Triggers updated_at não são criados —
// o lado Swift seta updated_at via PersistableRecord.

import Foundation
import GRDB

enum Migrations {
    static func register(into m: inout DatabaseMigrator) {
        m.registerMigration("v1_initial") { db in
            try v1Initial(db)
        }
        // ═══ v2_pull_cursor ════════════════════════════════════
        // Sprint 1A.6 sub-prompt E: cursor `last_sync_at` por tabela
        // pra catch-up sync via Edge Function `pull`.
        m.registerMigration("v2_pull_cursor") { db in
            try db.execute(sql: """
                CREATE TABLE sync_meta (
                    table_name      TEXT PRIMARY KEY,
                    last_sync_at    INTEGER NOT NULL DEFAULT 0
                );
            """)
        }
        // ═══ v2a_columns ═══════════════════════════════════════
        // Sprint 1A.4 — Prompt #16: novos campos em sessoes/pilotos/passageiros.
        // Espelha supabase/migrations/0006_v2_schema_columns.sql (a aplicar em prod
        // manualmente após o merge). Nome `v2a_columns` evita colisão com
        // `v2_pull_cursor` que já está em main.
        m.registerMigration("v2a_columns") { db in
            try db.execute(sql: "ALTER TABLE sessoes ADD COLUMN pneu_id TEXT REFERENCES pneus(id) ON DELETE SET NULL;")
            try db.execute(sql: "ALTER TABLE sessoes ADD COLUMN combustivel_id TEXT REFERENCES combustiveis(id) ON DELETE SET NULL;")
            try db.execute(sql: "ALTER TABLE sessoes ADD COLUMN qt_combustivel_litros REAL;")
            try db.execute(sql: "CREATE INDEX idx_sessoes_pneu ON sessoes(pneu_id);")
            try db.execute(sql: "CREATE INDEX idx_sessoes_combustivel ON sessoes(combustivel_id);")
            try db.execute(sql: "ALTER TABLE pilotos ADD COLUMN altura_cm INTEGER;")
            try db.execute(sql: "ALTER TABLE pilotos ADD COLUMN peso_kg REAL;")
            try db.execute(sql: "ALTER TABLE pilotos ADD COLUMN nascimento INTEGER;")
            try db.execute(sql: "ALTER TABLE passageiros ADD COLUMN altura_cm INTEGER;")
            try db.execute(sql: "ALTER TABLE passageiros ADD COLUMN peso_kg REAL;")
            try db.execute(sql: "ALTER TABLE passageiros ADD COLUMN nascimento INTEGER;")
        }
        // ═══ v4_licoes ═════════════════════════════════════════
        // Sprint 1A.5 — Prompt #20: catálogo curado de lições. Tabela
        // `licoes` é GLOBAL (não tem `time_id` — é dev-curated). Espelha
        // supabase/migrations/0004_licoes.sql (a aplicar em prod
        // manualmente após o merge). Seed das 12 lições é
        // responsabilidade do LicaoRepository.bootstrap() (canonico em
        // Swift, portado de src/data/lesson-library.js).
        m.registerMigration("v4_licoes") { db in
            try db.execute(sql: """
                CREATE TABLE licoes (
                    id                TEXT PRIMARY KEY,
                    titulo            TEXT NOT NULL,
                    descricao         TEXT,
                    categoria         TEXT NOT NULL,
                    nivel             TEXT NOT NULL,
                    fase              TEXT,
                    tipo_curva        TEXT,
                    sinais_requeridos TEXT,
                    ativa             INTEGER NOT NULL DEFAULT 1,
                    created_at        INTEGER NOT NULL,
                    updated_at        INTEGER NOT NULL,
                    synced_at         INTEGER
                );
            """)
            try db.execute(sql: "CREATE INDEX idx_licoes_ativa ON licoes(ativa);")
            try db.execute(sql: "CREATE INDEX idx_licoes_categoria ON licoes(categoria);")
        }
        // ═══ v5_pendencias ═════════════════════════════════════
        // Sprint 1A.5 — Prompt #21: checklist cascata por evento.
        // pendencias_template = catálogo curado (GLOBAL, igual licoes).
        // evento_pendencias = instâncias por evento (UNIQUE evento+template).
        // Espelha supabase/migrations/0005_pendencias.sql.
        m.registerMigration("v5_pendencias") { db in
            try db.execute(sql: """
                CREATE TABLE pendencias_template (
                    id            TEXT PRIMARY KEY,
                    grupo_id      TEXT NOT NULL,
                    grupo_titulo  TEXT NOT NULL,
                    grupo_num     TEXT NOT NULL,
                    titulo        TEXT NOT NULL,
                    observacao    TEXT,
                    obrigatorio   INTEGER NOT NULL DEFAULT 0,
                    ordem         INTEGER NOT NULL,
                    created_at    INTEGER NOT NULL,
                    updated_at    INTEGER NOT NULL,
                    synced_at     INTEGER
                );
            """)
            try db.execute(sql: """
                CREATE TABLE evento_pendencias (
                    id           TEXT PRIMARY KEY,
                    evento_id    TEXT NOT NULL REFERENCES eventos(id) ON DELETE CASCADE,
                    template_id  TEXT NOT NULL REFERENCES pendencias_template(id) ON DELETE CASCADE,
                    checado      INTEGER NOT NULL DEFAULT 0,
                    checado_at   INTEGER,
                    nota         TEXT,
                    created_at   INTEGER NOT NULL,
                    updated_at   INTEGER NOT NULL,
                    synced_at    INTEGER
                );
            """)
            try db.execute(sql: "CREATE INDEX idx_evento_pendencias_evento ON evento_pendencias(evento_id);")
            try db.execute(sql: "CREATE UNIQUE INDEX idx_evento_pendencias_unique ON evento_pendencias(evento_id, template_id);")
        }
        // ═══ v6_vmin_georef ════════════════════════════════════
        // MS-2.4 (PLANO_FASE_1) — segment_executions ganha o trio
        // (vmin_kmh, vmin_x, vmin_y). Persistência consumindo o Detector
        // real entra em MS-2.5; aqui só prepara o schema. Todas as
        // colunas NULL — execuções legadas continuam válidas sem o trio.
        // Espelha supabase/migrations/0007_vmin_georef.sql.
        m.registerMigration("v6_vmin_georef") { db in
            try db.execute(sql: "ALTER TABLE segment_executions ADD COLUMN vmin_kmh REAL;")
            try db.execute(sql: "ALTER TABLE segment_executions ADD COLUMN vmin_x REAL;")
            try db.execute(sql: "ALTER TABLE segment_executions ADD COLUMN vmin_y REAL;")
        }
        // ═══ v7_telemetry_samples_enriched ═════════════════════
        // MS-2.7 PR B (PLANO_FASE_1) — persistência da saída do
        // KalmanINSGPS (PR A, #99) por sample. Append-only ADR-014:
        // SEM synced_at, NÃO passa por sync_queue. Volume proibitivo
        // (36k rows/sessão a 10 Hz) será sincronizado por batch.
        // Schema-only — escrita real chega no MS-2.7 PR C
        // (LiveKalmanProcessor consumindo LiveTelemetryRecorder).
        // Espelha supabase/migrations/0008_telemetry_samples_enriched.sql.
        m.registerMigration("v7_telemetry_samples_enriched") { db in
            try db.execute(sql: """
                CREATE TABLE telemetry_samples_enriched (
                    id            INTEGER PRIMARY KEY AUTOINCREMENT,
                    time_id       TEXT NOT NULL REFERENCES times(id) ON DELETE CASCADE,
                    sessao_id     TEXT NOT NULL REFERENCES sessoes(id) ON DELETE CASCADE,
                    seq           INTEGER NOT NULL,
                    t             INTEGER NOT NULL,
                    t_mono        REAL,
                    x_m           REAL NOT NULL,
                    y_m           REAL NOT NULL,
                    vx_mps        REAL NOT NULL,
                    vy_mps        REAL NOT NULL,
                    heading_deg   REAL NOT NULL,
                    pos_sigma_m   REAL NOT NULL,
                    source_kalman INTEGER NOT NULL CHECK (source_kalman IN (0, 1)),
                    uploaded_at   INTEGER
                );
            """)
            try db.execute(sql: "CREATE INDEX idx_telemetry_enriched_sessao_seq ON telemetry_samples_enriched(sessao_id, seq);")
            try db.execute(sql: "CREATE INDEX idx_telemetry_enriched_sessao_t ON telemetry_samples_enriched(sessao_id, t);")
        }
        // ═══ v8_track_geo_anchors_view_box ═════════════════════
        // MS-2.6.c (PLANO_FASE_1) — geo_ancoras (em tracks) + view_box
        // (em track_layouts) deixam de viver hardcoded em SeedBrasilia
        // e passam a ser persistidos. Pré-requisito pra TelemetriaView
        // largar `SeedBrasilia.make()` e usar `TrackRepository.currentTrack()`,
        // e pra cadastro de pista pelo usuário no futuro.
        // Espelha supabase/migrations/0009_track_geo_anchors_view_box.sql.
        // Colunas TEXT (JSON) — mesmo padrão de svg_path, parciais,
        // linha_chegada, geometria.
        m.registerMigration("v8_track_geo_anchors_view_box") { db in
            try db.execute(sql: "ALTER TABLE tracks         ADD COLUMN geo_ancoras TEXT;")
            try db.execute(sql: "ALTER TABLE track_layouts  ADD COLUMN view_box    TEXT;")
        }
        // ═══ v9_telemetry_enriched_gap_duration ═════════════════
        // A-07 (#117 PR A) — Kalman gap recovery resetando
        // covariância em gap > 5s. `gap_duration_ms` é setado só na
        // amostra que disparou reset. Field test 2026-05-06 expôs
        // pos_sigma divergindo pra 1e+55 quando app foi morto em
        // background — esta coluna torna o evento observável e
        // alimenta UI de aviso ("captura interrompida X s").
        // Espelha supabase/migrations/0010_kalman_gap_duration.sql.
        m.registerMigration("v9_telemetry_enriched_gap_duration") { db in
            try db.execute(sql: "ALTER TABLE telemetry_samples_enriched ADD COLUMN gap_duration_ms REAL;")
        }

        // ═══ v10_brasilia_uuid ═════════════════════════════════
        // Bug E1: track id literal `"trk_brasilia"` é incompatível com
        // Postgres que tem `tracks.id` uuid. Evento real (4E6DA001)
        // travou no sync com `invalid input syntax for type uuid`.
        // Renomeia pro UUID5 determinístico (DNS namespace, "p1fast.brasilia"):
        //   e8335412-3312-54fe-b634-db2d02c7fa81
        // Servidor cria a row em tracks com mesmo UUID via migration
        // 0012_seed_brasilia.sql. defer_foreign_keys evita CASCADE
        // problemas durante o re-bind das FKs.
        m.registerMigration("v10_brasilia_uuid") { db in
            let oldId = "trk_brasilia"
            let newId = "e8335412-3312-54fe-b634-db2d02c7fa81"
            try db.execute(sql: "PRAGMA defer_foreign_keys = ON;")
            try db.execute(sql: "UPDATE tracks SET id = ? WHERE id = ?;", arguments: [newId, oldId])
            try db.execute(sql: "UPDATE track_layouts SET track_id = ? WHERE track_id = ?;", arguments: [newId, oldId])
            try db.execute(sql: "UPDATE eventos SET track_id = ? WHERE track_id = ?;", arguments: [newId, oldId])
            try db.execute(sql: "UPDATE retas_especiais SET track_id = ? WHERE track_id = ?;", arguments: [newId, oldId])
            // `marcos` no schema local referencia layouts (`layout_id`),
            // não tracks direto — não precisa rebind aqui. No servidor
            // marcos tem `track_id` direto, mas isso é coberto pelo
            // catálogo (track_layouts.track_id já aponta pro novo UUID).
        }

        // ═══ v11_sync_queue_last_error ═════════════════════════
        // Sem isso, o motivo de rejeição da Edge Function `sync` (stale-write,
        // not-member-of-time, db-error, row-not-found, ...) era descartado em
        // `incrementAttempts`. Field test 2026-05-09: row de pilotos·update
        // bateu attempts=5 sem o usuário (nem o Claude) saber o porquê — só
        // dava pra adivinhar. last_error é local-only (não vai pro servidor),
        // sobrescrito a cada nova tentativa rejeitada.
        m.registerMigration("v11_sync_queue_last_error") { db in
            try db.execute(sql: "ALTER TABLE sync_queue ADD COLUMN last_error TEXT;")
        }

        // ═══ v12_reset_legacy_dead_letters ═════════════════════
        // Rows que viraram dead-letter ANTES da v11 não têm last_error
        // gravado — perderam o motivo da falha. Bug raiz (trigger Postgres
        // sobrescrevendo updated_at + drainer não tratando stale-write)
        // foi resolvido em paralelo: trigger fixed em
        // 0013_set_updated_at_respects_client.sql, drainer trata
        // stale-write como drain canônico LWW. Reset zera só rows legacy
        // (last_error IS NULL) — novos dead-letters preservam state.
        m.registerMigration("v12_reset_legacy_dead_letters") { db in
            try db.execute(sql: """
                UPDATE sync_queue SET attempts = 0
                WHERE attempts >= 5 AND last_error IS NULL;
            """)
        }

        // ═══ v13_nascimento_seconds_to_ms ══════════════════════
        // PilotoCadastroView/PassageiroCadastroView gravavam nascimento
        // em SEGUNDOS desde epoch (`Int64(date.timeIntervalSince1970)`).
        // Edge Function `coerceTimestamps` faz `new Date(v).toISOString()`
        // assumindo MS — então 1265673600 (2010-02-09 em segundos) virava
        // 1970-01-15 em ms (14.6 dias após epoch). Field test 2026-05-09:
        // server tinha Bubi com nascimento="1970-01-15", correto seria
        // "2010-02-09". Conversão 1× pra alinhar com o resto do app
        // (created_at, updated_at, data_aplicacao já são ms).
        // Filtro `< 100000000000` (1e11) protege contra dupla aplicação:
        // valores em ms já estão acima dessa threshold (10^12 pra
        // datas pós-2001), em segundos abaixo (10^9 pra datas pós-2001).
        m.registerMigration("v13_nascimento_seconds_to_ms") { db in
            try db.execute(sql: """
                UPDATE pilotos SET nascimento = nascimento * 1000
                WHERE nascimento IS NOT NULL AND nascimento < 100000000000;
            """)
            try db.execute(sql: """
                UPDATE passageiros SET nascimento = nascimento * 1000
                WHERE nascimento IS NOT NULL AND nascimento < 100000000000;
            """)
        }

        // ═══ v14_ms4_sessoes_extensions ════════════════════════
        // MS-4 etapa 1. Espelha supabase/migrations/0014_ms4_sessoes_extensions.sql.
        // Campos novos pra StintPlan estendido — paradas_box, ia_ligada,
        // mapa_ghost_ligado, licao_id, cancelado_em, pilotos_revezamento,
        // convidado_id. Decisões em docs/FRENTES_POS_MS4.md (PR #175).
        //
        // Papel 'chefe_equipe' (Q23) é só servidor — tabela usuarios_time
        // não existe em SQLite local (sandbox por usuário, sem multi-user
        // local). Permissões consumem auth.role via TeamContext.
        m.registerMigration("v14_ms4_sessoes_extensions") { db in
            try db.execute(sql: "ALTER TABLE sessoes ADD COLUMN paradas_box TEXT NOT NULL DEFAULT '[]';")
            try db.execute(sql: "ALTER TABLE sessoes ADD COLUMN ia_ligada INTEGER NOT NULL DEFAULT 0;")
            try db.execute(sql: "ALTER TABLE sessoes ADD COLUMN mapa_ghost_ligado INTEGER NOT NULL DEFAULT 0;")
            try db.execute(sql: "ALTER TABLE sessoes ADD COLUMN licao_id TEXT REFERENCES licoes(id) ON DELETE SET NULL;")
            try db.execute(sql: "ALTER TABLE sessoes ADD COLUMN cancelado_em INTEGER;")
            try db.execute(sql: "ALTER TABLE sessoes ADD COLUMN pilotos_revezamento TEXT;")
            try db.execute(sql: "ALTER TABLE sessoes ADD COLUMN convidado_id TEXT REFERENCES pilotos(id) ON DELETE SET NULL;")
            try db.execute(sql: "CREATE INDEX IF NOT EXISTS idx_sessoes_licao ON sessoes(licao_id);")
            try db.execute(sql: "CREATE INDEX IF NOT EXISTS idx_sessoes_convidado ON sessoes(convidado_id);")
        }

        // ═══ v15_ms11_video_streams ════════════════════════════
        // MS-11 etapa 1. Espelha supabase/migrations/0015_ms11_video_streams.sql.
        // Tabela video_streams (1:1 com sessoes) registra cada transmissão
        // de vídeo ao vivo via Daily.co. ADR-024 escolheu Daily.co como
        // serviço de stream do MVP. Decisões registradas em respostas
        // do Flávio em 2026-05-11 (rodadas 1+2).
        //
        // RLS local não tem equivalente — sandbox do device é por usuário.
        // Apenas member do time vê streams no servidor (RLS Postgres).
        m.registerMigration("v15_ms11_video_streams") { db in
            try db.execute(sql: """
                CREATE TABLE video_streams (
                    id                   TEXT PRIMARY KEY,
                    time_id              TEXT NOT NULL REFERENCES times(id) ON DELETE CASCADE,
                    sessao_id            TEXT NOT NULL REFERENCES sessoes(id) ON DELETE CASCADE,
                    daily_room_url       TEXT NOT NULL,
                    daily_room_name      TEXT NOT NULL,
                    status               TEXT NOT NULL DEFAULT 'iniciando'
                                         CHECK (status IN ('iniciando','ao_vivo','sem_sinal','encerrado','falha')),
                    started_at           INTEGER,
                    ended_at             INTEGER,
                    ultima_heartbeat     INTEGER,
                    bateria_inicio       INTEGER CHECK (bateria_inicio IS NULL OR (bateria_inicio BETWEEN 0 AND 100)),
                    bateria_fim          INTEGER CHECK (bateria_fim IS NULL OR (bateria_fim BETWEEN 0 AND 100)),
                    motivo_encerramento  TEXT,
                    created_at           INTEGER NOT NULL,
                    updated_at           INTEGER NOT NULL,
                    synced_at            INTEGER
                );
            """)
            try db.execute(sql: "CREATE UNIQUE INDEX idx_video_streams_sessao ON video_streams(sessao_id);")
            try db.execute(sql: "CREATE INDEX idx_video_streams_time_started ON video_streams(time_id, started_at DESC);")
            // Link público por evento (Q2.4) — vale o dia inteiro
            try db.execute(sql: "ALTER TABLE eventos ADD COLUMN link_publico_video_token TEXT;")
            try db.execute(sql: "CREATE INDEX IF NOT EXISTS idx_eventos_link_publico ON eventos(link_publico_video_token);")
        }

        // ═══ v16_volta_video ═══════════════════════════════════
        // F4 etapa 2. Espelha supabase/migrations/0016_volta_video.sql.
        // Tabela volta_video indexa cada volta dentro da gravação Daily.co
        // (1 gravação por stream, 1 stream por sessão). Cada row marca
        // onde a volta começa/termina dentro do vídeo + status de triagem.
        //
        // Decisões registradas (rodada 1+2 de 2026-05-11):
        //   Q18+Q2.5: gravação cobre todo stream; triagem volta-a-volta = F4
        //   Q2.5: triagem por piloto + chefe da equipe (refinada em F4.6)
        m.registerMigration("v16_volta_video") { db in
            try db.execute(sql: """
                CREATE TABLE volta_video (
                    id               TEXT PRIMARY KEY,
                    time_id          TEXT NOT NULL REFERENCES times(id) ON DELETE CASCADE,
                    video_stream_id  TEXT NOT NULL REFERENCES video_streams(id) ON DELETE CASCADE,
                    volta_id         TEXT NOT NULL REFERENCES voltas(id) ON DELETE CASCADE,
                    t_inicio_ms      INTEGER NOT NULL CHECK (t_inicio_ms >= 0),
                    t_fim_ms         INTEGER NOT NULL CHECK (t_fim_ms > t_inicio_ms),
                    triagem_status   TEXT NOT NULL DEFAULT 'pendente'
                                     CHECK (triagem_status IN ('pendente','mantida','descartada')),
                    triada_por       TEXT,
                    triada_em        INTEGER,
                    created_at       INTEGER NOT NULL,
                    updated_at       INTEGER NOT NULL,
                    synced_at        INTEGER
                );
            """)
            try db.execute(sql: "CREATE UNIQUE INDEX idx_volta_video_volta ON volta_video(volta_id);")
            try db.execute(sql: "CREATE INDEX idx_volta_video_stream ON volta_video(video_stream_id);")
            try db.execute(sql: "CREATE INDEX idx_volta_video_time_status ON volta_video(time_id, triagem_status);")
        }

        // ═══ v17_pessoas ═══════════════════════════════════════
        // F1 etapa A.1 (Unificação de pessoas multi-papel). Espelha
        // supabase/migrations/0018_pessoas.sql. Tabela `pessoas`
        // unifica pilotos + passageiros + papéis novos (engenheiro,
        // mecanico, coach, convidado, chefe_equipe) numa entidade só.
        //
        // Fase A: cria tabela vazia. Fase B (futura) migra dados de
        // pilotos+passageiros, atualiza sessoes, reescreve repos e UIs.
        //
        // Mockups Onda 1 (PR #174) + decisão Flávio: uma única entidade
        // Pessoa com múltiplos papéis selecionáveis.
        m.registerMigration("v17_pessoas") { db in
            try db.execute(sql: """
                CREATE TABLE pessoas (
                    id          TEXT PRIMARY KEY,
                    time_id     TEXT NOT NULL REFERENCES times(id) ON DELETE CASCADE,
                    nome        TEXT NOT NULL CHECK (LENGTH(TRIM(nome)) > 0),
                    user_id     TEXT,
                    altura_cm   INTEGER CHECK (altura_cm IS NULL OR (altura_cm BETWEEN 50 AND 250)),
                    peso_kg     REAL CHECK (peso_kg IS NULL OR (peso_kg BETWEEN 20 AND 250)),
                    nascimento  INTEGER,
                    created_at  INTEGER NOT NULL,
                    updated_at  INTEGER NOT NULL,
                    synced_at   INTEGER
                );
            """)
            try db.execute(sql: "CREATE INDEX idx_pessoas_time ON pessoas(time_id);")
            try db.execute(sql: "CREATE INDEX idx_pessoas_user ON pessoas(user_id) WHERE user_id IS NOT NULL;")
        }

        // ═══ v18_pessoa_papeis ═════════════════════════════════
        // F1 etapa A.2. Espelha supabase/migrations/0019_pessoa_papeis.sql.
        // Relação 1:N — cada pessoa pode ter N papéis simultâneos.
        // PK composta (pessoa_id, papel) impede duplicata silenciosa.
        m.registerMigration("v18_pessoa_papeis") { db in
            try db.execute(sql: """
                CREATE TABLE pessoa_papeis (
                    pessoa_id   TEXT NOT NULL REFERENCES pessoas(id) ON DELETE CASCADE,
                    papel       TEXT NOT NULL CHECK (papel IN (
                                  'piloto','passageiro','engenheiro',
                                  'mecanico','coach','convidado','chefe_equipe'
                                )),
                    created_at  INTEGER NOT NULL,
                    synced_at   INTEGER,
                    PRIMARY KEY (pessoa_id, papel)
                );
            """)
            try db.execute(sql: "CREATE INDEX idx_pessoa_papeis_papel ON pessoa_papeis(papel);")
        }

        // ═══ v19_manutencao_consumiveis ════════════════════════
        // Reforma 2026-05-31: histórico de trocas de consumíveis
        // (modelo CHECAGEM ≠ TROCA). O catálogo dos 30 itens vive no
        // domínio (CatalogoConsumiveisCelta); aqui guardamos só as
        // TROCAS feitas, pra calcular a vida real e o aprendizado
        // preditivo. Tabela local — sync pra nuvem fica pra depois.
        m.registerMigration("v19_manutencao_consumiveis") { db in
            // Bancos que já receberam a função Manutenção órfã de 18/05
            // têm uma tabela `manutencoes` com esquema ANTIGO e
            // incompatível. Preserva renomeando antes de criar a nova —
            // não perde dados e não colide (idempotente em device usado).
            if try db.tableExists("manutencoes") {
                try db.execute(sql: "ALTER TABLE manutencoes RENAME TO manutencoes_legado_2026_05_18;")
            }
            try db.execute(sql: """
                CREATE TABLE manutencoes (
                    id                TEXT PRIMARY KEY,
                    time_id           TEXT NOT NULL REFERENCES times(id) ON DELETE CASCADE,
                    carro_id          TEXT NOT NULL REFERENCES carros(id) ON DELETE CASCADE,
                    item_codigo       TEXT NOT NULL,
                    ocorrido_em       INTEGER NOT NULL,
                    marca             TEXT,
                    modelo            TEXT,
                    especificacao     TEXT,
                    observacao        TEXT,
                    foto_url          TEXT,
                    validade_etiqueta INTEGER,
                    created_at        INTEGER NOT NULL,
                    updated_at        INTEGER NOT NULL,
                    synced_at         INTEGER
                );
            """)
            try db.execute(sql: "CREATE INDEX IF NOT EXISTS idx_manutencoes_v19_carro_item ON manutencoes(carro_id, item_codigo);")
        }

        // ═══ v26_pecas — função Estoque (peças por carro, 2026-05-17) ══
        // Trazida pra versão oficial em 2026-05-31. MESMO NOME da migration
        // original: bancos que já receberam a função (iPhone 18/05) têm a
        // migration registrada e o GRDB pula. IF NOT EXISTS protege o caso
        // de a tabela existir sem a migration registrada (lição manutencoes).
        m.registerMigration("v26_pecas") { db in
            try db.execute(sql: """
                CREATE TABLE IF NOT EXISTS pecas_locais (
                    id          TEXT PRIMARY KEY,
                    time_id     TEXT NOT NULL,
                    nome        TEXT NOT NULL,
                    descricao   TEXT,
                    ordem       INTEGER NOT NULL DEFAULT 0,
                    created_at  INTEGER NOT NULL,
                    updated_at  INTEGER NOT NULL,
                    synced_at   INTEGER
                );
            """)
            try db.execute(sql: "CREATE INDEX IF NOT EXISTS idx_pecas_locais_time ON pecas_locais(time_id);")
            try db.execute(sql: "CREATE INDEX IF NOT EXISTS idx_pecas_locais_ordem ON pecas_locais(ordem);")

            try db.execute(sql: """
                CREATE TABLE IF NOT EXISTS pecas (
                    id              TEXT PRIMARY KEY,
                    time_id         TEXT NOT NULL,
                    carro_id        TEXT NOT NULL REFERENCES carros(id) ON DELETE CASCADE,
                    nome            TEXT NOT NULL,
                    codigo          TEXT,
                    area            TEXT NOT NULL,
                    tipo            TEXT NOT NULL DEFAULT 'componente',
                    especificacao   TEXT,
                    foto_url        TEXT,
                    quantidade      INTEGER NOT NULL DEFAULT 0,
                    local_id        TEXT REFERENCES pecas_locais(id) ON DELETE SET NULL,
                    observacoes     TEXT,
                    created_at      INTEGER NOT NULL,
                    updated_at      INTEGER NOT NULL,
                    synced_at       INTEGER
                );
            """)
            try db.execute(sql: "CREATE INDEX IF NOT EXISTS idx_pecas_carro ON pecas(carro_id);")
            try db.execute(sql: "CREATE INDEX IF NOT EXISTS idx_pecas_area ON pecas(area);")
            try db.execute(sql: "CREATE INDEX IF NOT EXISTS idx_pecas_tipo ON pecas(tipo);")
            try db.execute(sql: "CREATE INDEX IF NOT EXISTS idx_pecas_local ON pecas(local_id);")
            try db.execute(sql: "CREATE INDEX IF NOT EXISTS idx_pecas_time ON pecas(time_id);")

            try db.execute(sql: """
                CREATE TABLE IF NOT EXISTS pecas_movimentacoes (
                    id              TEXT PRIMARY KEY,
                    time_id         TEXT NOT NULL,
                    peca_id         TEXT NOT NULL REFERENCES pecas(id) ON DELETE CASCADE,
                    delta           INTEGER NOT NULL,
                    observacao      TEXT,
                    ocorrido_em     INTEGER NOT NULL,
                    created_at      INTEGER NOT NULL,
                    synced_at       INTEGER
                );
            """)
            try db.execute(sql: "CREATE INDEX IF NOT EXISTS idx_pecas_mov_peca ON pecas_movimentacoes(peca_id);")
            try db.execute(sql: "CREATE INDEX IF NOT EXISTS idx_pecas_mov_ocorrido ON pecas_movimentacoes(ocorrido_em);")
        }

        // v27 — preço unitário opcional (centavos). SQLite não tem ADD
        // COLUMN IF NOT EXISTS; o try? cobre o caso da coluna já existir
        // (device com v27 aplicada o GRDB pula pelo nome de qualquer forma).
        m.registerMigration("v27_pecas_preco") { db in
            try? db.execute(sql: "ALTER TABLE pecas ADD COLUMN preco_unitario_cents INTEGER;")
        }

        // v28 — pendências consumíveis (óleo X litros, gasolina Y litros).
        // Alinha o banco local com a nuvem (supabase/migrations/
        // 0038_iphone_sync_compat_preservando.sql: eh_consumivel + unidade em
        // pendencias_template; quantidade em evento_pendencias). O modelo
        // (Models.swift: PendenciaTemplate.ehConsumivel/unidade,
        // EventoPendencia.quantidade) já espera essas colunas — esta migration
        // estava no lado descartado da colisão v19 e voltou aqui em 2026-06-03.
        // try? cobre o caso da coluna já existir (device que rodou a antiga
        // v19_pendencias_consumivel): SQLite não tem ADD COLUMN IF NOT EXISTS.
        m.registerMigration("v28_pendencias_consumivel") { db in
            try? db.execute(sql: "ALTER TABLE pendencias_template ADD COLUMN eh_consumivel INTEGER NOT NULL DEFAULT 0;")
            try? db.execute(sql: "ALTER TABLE pendencias_template ADD COLUMN unidade TEXT;")
            try? db.execute(sql: "ALTER TABLE evento_pendencias ADD COLUMN quantidade REAL;")
        }

        // v29 — pendências ADICIONAIS (incluídas pelo usuário) por evento.
        // LOCAL-ONLY: esta tabela NÃO passa pelo SyncQueue, então a tabela
        // `evento_pendencias` (que sobe pra nuvem/produção) fica intacta. O app
        // é mono-iPhone (ADR-018), então não precisa sincronizar estes itens.
        // Cada item: título livre + grupo escolhido + checado. Removível.
        m.registerMigration("v29_pendencias_adicionais") { db in
            try db.execute(sql: """
                CREATE TABLE IF NOT EXISTS evento_pendencias_extra (
                    id           TEXT PRIMARY KEY,
                    evento_id    TEXT NOT NULL REFERENCES eventos(id) ON DELETE CASCADE,
                    grupo_id     TEXT NOT NULL,
                    grupo_titulo TEXT NOT NULL,
                    grupo_num    TEXT NOT NULL,
                    titulo       TEXT NOT NULL,
                    checado      INTEGER NOT NULL DEFAULT 0,
                    checado_at   INTEGER,
                    created_at   INTEGER NOT NULL,
                    updated_at   INTEGER NOT NULL
                );
            """)
            try db.execute(sql: "CREATE INDEX IF NOT EXISTS idx_evento_pendencias_extra_evento ON evento_pendencias_extra(evento_id);")
        }

        // v30 — Estoque geral (unificado) + contador "peguei" por evento.
        // LOCAL-ONLY: estas duas tabelas NÃO passam pelo SyncQueue, então o
        // estoque do carro (`pecas`, que sobe pra nuvem/produção) fica intacto.
        // Desenho aprovado por Flávio em 2026-06-14.
        //   • estoque_item: item unificado (estoque geral OU de um carro), com a
        //     riqueza nova (item/ferramenta, bloco, categoria, especificação,
        //     como conta a quantidade — simples/embalagem/conjunto).
        //   • evento_pendencia_pegou: quantos já "peguei" de cada item, por
        //     evento (a posse mora no estoque; o "peguei" é por evento).
        m.registerMigration("v30_estoque_geral_e_pegou") { db in
            try db.execute(sql: """
                CREATE TABLE IF NOT EXISTS estoque_item (
                    id             TEXT PRIMARY KEY,
                    time_id        TEXT NOT NULL,
                    escopo         TEXT NOT NULL DEFAULT 'geral',
                    kind           TEXT NOT NULL DEFAULT 'item',
                    grupo_id       TEXT NOT NULL,
                    grupo_titulo   TEXT NOT NULL,
                    grupo_num      TEXT NOT NULL,
                    nome           TEXT NOT NULL,
                    especificacao  TEXT,
                    categoria      TEXT NOT NULL DEFAULT 'obrig',
                    contagem       TEXT NOT NULL DEFAULT 'simples',
                    quantidade     INTEGER NOT NULL DEFAULT 1,
                    volume         REAL,
                    unidade        TEXT,
                    embalagens     INTEGER,
                    partes_json    TEXT,
                    foto_url       TEXT,
                    created_at     INTEGER NOT NULL,
                    updated_at     INTEGER NOT NULL
                );
            """)
            try db.execute(sql: "CREATE INDEX IF NOT EXISTS idx_estoque_item_escopo ON estoque_item(escopo);")
            try db.execute(sql: """
                CREATE TABLE IF NOT EXISTS evento_pendencia_pegou (
                    id          TEXT PRIMARY KEY,
                    evento_id   TEXT NOT NULL,
                    item_id     TEXT NOT NULL,
                    pegou       INTEGER NOT NULL DEFAULT 0,
                    updated_at  INTEGER NOT NULL
                );
            """)
            try db.execute(sql: "CREATE UNIQUE INDEX IF NOT EXISTS idx_evento_pendencia_pegou_uq ON evento_pendencia_pegou(evento_id, item_id);")
        }

        // v31 — Estoque UNIFICADO passa a SINCRONIZAR (backup na nuvem).
        // Decisão de Flávio 2026-06-14 ("um só, com backup na nuvem"). A tabela
        // estoque_item (v30) ganha synced_at e deixa de ser local-only: a partir
        // daqui o repo enfileira no SyncQueue e o pull traz do servidor.
        // (A tabela na nuvem é criada pela migration 0046 — aplicada à parte.)
        m.registerMigration("v31_estoque_item_sync") { db in
            try? db.execute(sql: "ALTER TABLE estoque_item ADD COLUMN synced_at INTEGER;")
        }

        // v32 — Apagados (lixeira) por entidade da Garagem. Pedido de Flávio
        // 2026-06-14: "apagar do app, mas deixar em memória para resgatar".
        // LOCAL-ONLY: esta tabela NÃO passa pelo SyncQueue. Apagar um carro/
        // piloto/passageiro/combustível/lição vira apenas um registro AQUI —
        // o dado original (que sobe pra nuvem/produção) fica INTACTO. As
        // listas escondem os itens com id presente aqui; resgatar = remover
        // a linha. App mono-iPhone (ADR-018), não precisa sincronizar isto.
        //   • entidade: 'carros'|'pilotos'|'passageiros'|'combustiveis'|'licoes'
        //   • item_id:  id do registro escondido (na tabela sincronizada).
        //   • rotulo:   nome do item no momento do arquivamento (mostra em
        //               Apagados sem depender de join com a tabela origem).
        m.registerMigration("v32_item_arquivado") { db in
            try db.execute(sql: """
                CREATE TABLE IF NOT EXISTS item_arquivado (
                    id            TEXT PRIMARY KEY,
                    entidade      TEXT NOT NULL,
                    item_id       TEXT NOT NULL,
                    rotulo        TEXT NOT NULL DEFAULT '',
                    arquivado_em  INTEGER NOT NULL
                );
            """)
            try db.execute(sql: "CREATE UNIQUE INDEX IF NOT EXISTS idx_item_arquivado_uq ON item_arquivado(entidade, item_id);")
        }

        // Combustível padrão do carro (etanol/gasolina) — decisão Flávio
        // 19/06/2026. Default 'etanol' (hoje o time só roda etanol). Carros
        // já cadastrados ganham 'etanol' automaticamente.
        m.registerMigration("v33_carro_combustivel") { db in
            try db.execute(sql: "ALTER TABLE carros ADD COLUMN combustivel TEXT DEFAULT 'etanol';")
        }

        // ═══ v34_freios ═══════════════════════════════════════
        // Cadastro próprio de itens de freio por carro (decisão Flávio
        // 19/06/2026: "criar cadastro próprio igual pneu"). Mesmo molde de
        // `pneus`: FK pra carros/times, sincroniza pela sync_queue. `tipo`
        // guarda o código do componente (pastilhas/discos/fluido_freio).
        m.registerMigration("v34_freios") { db in
            try db.execute(sql: """
                CREATE TABLE IF NOT EXISTS freios (
                    id            TEXT PRIMARY KEY,
                    time_id       TEXT NOT NULL REFERENCES times(id) ON DELETE CASCADE,
                    carro_id      TEXT NOT NULL REFERENCES carros(id) ON DELETE CASCADE,
                    tipo          TEXT,
                    marca         TEXT,
                    especificacao TEXT,
                    created_at    INTEGER NOT NULL,
                    updated_at    INTEGER NOT NULL,
                    synced_at     INTEGER
                );
            """)
            try db.execute(sql: "CREATE INDEX IF NOT EXISTS idx_freios_carro ON freios(carro_id);")
            try db.execute(sql: "CREATE INDEX IF NOT EXISTS idx_freios_time ON freios(time_id);")
        }

        m.registerMigration("v35_checklist_pista") { db in
            // Checklist de Pista — lista padrão editável de checagens de SAÍDA e
            // CHEGADA. Itens são desativados (ativo=0), nunca apagados do padrão.
            try db.execute(sql: """
                CREATE TABLE IF NOT EXISTS checklist_item (
                    id            TEXT PRIMARY KEY,
                    time_id       TEXT NOT NULL REFERENCES times(id) ON DELETE CASCADE,
                    momento       TEXT NOT NULL,
                    nome          TEXT NOT NULL,
                    papel         TEXT NOT NULL,
                    obrigatorio   INTEGER NOT NULL DEFAULT 1,
                    ativo         INTEGER NOT NULL DEFAULT 1,
                    ordem         INTEGER NOT NULL DEFAULT 0,
                    created_at    INTEGER NOT NULL,
                    updated_at    INTEGER NOT NULL,
                    synced_at     INTEGER
                );
            """)
            try db.execute(sql: "CREATE INDEX IF NOT EXISTS idx_checklist_item_time ON checklist_item(time_id);")
            try db.execute(sql: "CREATE INDEX IF NOT EXISTS idx_checklist_item_momento ON checklist_item(momento);")

            // Tique por EVENTO (quem já fez o quê na corrida do dia).
            try db.execute(sql: """
                CREATE TABLE IF NOT EXISTS checklist_tique (
                    id              TEXT PRIMARY KEY,
                    time_id         TEXT NOT NULL REFERENCES times(id) ON DELETE CASCADE,
                    evento_id       TEXT NOT NULL,
                    item_id         TEXT NOT NULL,
                    checado         INTEGER NOT NULL DEFAULT 0,
                    checado_por     TEXT,
                    checado_papel   TEXT,
                    checado_at      INTEGER,
                    updated_at      INTEGER NOT NULL,
                    synced_at       INTEGER
                );
            """)
            try db.execute(sql: "CREATE UNIQUE INDEX IF NOT EXISTS idx_checklist_tique_uq ON checklist_tique(evento_id, item_id);")
        }

        // ═══ v36_equipe_membros ════════════════════════════════
        // Equipe do box: pessoa + papel único + PIN (4 dígitos, guardado como
        // HASH, nunca em texto). Entrada simples por PIN (decisão Flávio 23/06).
        // ativo=0 remove da equipe sem apagar histórico. Tabela local; sync
        // pra nuvem fica pra depois.
        m.registerMigration("v36_equipe_membros") { db in
            try db.execute(sql: """
                CREATE TABLE equipe_membros (
                    id          TEXT PRIMARY KEY,
                    time_id     TEXT NOT NULL REFERENCES times(id) ON DELETE CASCADE,
                    nome        TEXT NOT NULL CHECK (LENGTH(TRIM(nome)) > 0),
                    papel       TEXT NOT NULL CHECK (papel IN (
                                  'piloto','passageiro','engenheiro',
                                  'mecanico','coach','convidado','chefe_equipe'
                                )),
                    pin_hash    TEXT,
                    pin_set_em  INTEGER,
                    ativo       INTEGER NOT NULL DEFAULT 1,
                    created_at  INTEGER NOT NULL,
                    updated_at  INTEGER NOT NULL,
                    synced_at   INTEGER
                );
            """)
            try db.execute(sql: "CREATE INDEX idx_equipe_membros_time ON equipe_membros(time_id);")
        }

        // ═══ v37_stint_check ═══════════════════════════════════
        // Marcações do checklist DENTRO de um stint: cada item marcado como
        // feito, com quem fez/conferiu e quando. Uma marca por (stint, item).
        // Alimenta o finalizar e a pendência (obrigatório não feito). Local.
        m.registerMigration("v37_stint_check") { db in
            try db.execute(sql: """
                CREATE TABLE stint_check (
                    id          TEXT PRIMARY KEY,
                    time_id     TEXT NOT NULL REFERENCES times(id) ON DELETE CASCADE,
                    stint_id    TEXT NOT NULL,
                    item_id     TEXT NOT NULL,
                    feito       INTEGER NOT NULL DEFAULT 0,
                    feito_por   TEXT,
                    feito_papel TEXT,
                    feito_em    INTEGER,
                    updated_at  INTEGER NOT NULL,
                    synced_at   INTEGER
                );
            """)
            try db.execute(sql: "CREATE UNIQUE INDEX idx_stint_check_uq ON stint_check(stint_id, item_id);")
        }

        // ═══ v38_dia_check ═════════════════════════════════════
        // Marcações do checklist do DIA do evento: cada item marcado como
        // feito, com quem fez/conferiu e quando. Âncora = evento + dia
        // (uma marca por evento+dia+item). Alimenta o finalizar e a pendência
        // (obrigatório não feito). Local. Irmão de stint_check (v37).
        m.registerMigration("v38_dia_check") { db in
            try db.execute(sql: """
                CREATE TABLE dia_check (
                    id          TEXT PRIMARY KEY,
                    time_id     TEXT NOT NULL REFERENCES times(id) ON DELETE CASCADE,
                    evento_id   TEXT NOT NULL,
                    dia         TEXT NOT NULL,
                    item_id     TEXT NOT NULL,
                    feito       INTEGER NOT NULL DEFAULT 0,
                    feito_por   TEXT,
                    feito_papel TEXT,
                    feito_em    INTEGER,
                    updated_at  INTEGER NOT NULL,
                    synced_at   INTEGER
                );
            """)
            try db.execute(sql: "CREATE UNIQUE INDEX idx_dia_check_uq ON dia_check(evento_id, dia, item_id);")
        }

        // ═══ v39_stint_catalogo ════════════════════════════════
        // Catálogo EDITÁVEL do checklist do stint (pedido Flávio 11/07/2026:
        // "em garagem os itens de pré/pós-stint devem ser editáveis — incluir,
        // excluir e reorganizar"). Semeado da lista aprovada 23-24/06
        // (CatalogoChecklistStint.padrao). Excluir = ativo 0 (nunca DELETE,
        // preserva histórico de marcações em stint_check). `faz`/`confere`
        // guardam papéis em CSV (ex.: "piloto,chefe_equipe").
        m.registerMigration("v39_stint_catalogo") { db in
            try db.execute(sql: """
                CREATE TABLE stint_catalogo_item (
                    id          TEXT PRIMARY KEY,
                    time_id     TEXT NOT NULL REFERENCES times(id) ON DELETE CASCADE,
                    nome        TEXT NOT NULL CHECK (LENGTH(TRIM(nome)) > 0),
                    momento     TEXT NOT NULL CHECK (momento IN ('pre','pos')),
                    obrigatorio INTEGER NOT NULL DEFAULT 1,
                    faz         TEXT NOT NULL DEFAULT '',
                    confere     TEXT NOT NULL DEFAULT '',
                    condicional INTEGER NOT NULL DEFAULT 0,
                    ordem       INTEGER NOT NULL DEFAULT 0,
                    ativo       INTEGER NOT NULL DEFAULT 1,
                    created_at  INTEGER NOT NULL,
                    updated_at  INTEGER NOT NULL,
                    synced_at   INTEGER
                );
            """)
            try db.execute(sql: "CREATE INDEX idx_stint_catalogo_time ON stint_catalogo_item(time_id, momento, ordem);")
        }

        // ═══ v40_regulagem_avaliacoes ══════════════════════════
        // Desempenho de cada VERSÃO de regulagem (pedido Flávio 07/10/2026):
        // tempo de volta (digitado ou do stint ligado), percepção do piloto
        // em curva/reta/frenagem/aceleração (nota 1–5 + texto), equilíbrio na
        // curva, pneu e temperaturas. A versão em si é uma linha de
        // `configuracoes` (fonte única). Espelho da nuvem: migration 0054
        // (Supabase) — sobe pela fila e desce pelo pull (Flávio 09/10/2026:
        // vários celulares, dado na nuvem). Nome v40 porque v39 já é usado
        // em outra linha (v39_stint_catalogo).
        m.registerMigration("v40_regulagem_avaliacoes") { db in
            try db.execute(sql: """
                CREATE TABLE IF NOT EXISTS regulagem_avaliacoes (
                    id                  TEXT PRIMARY KEY,
                    time_id             TEXT NOT NULL REFERENCES times(id) ON DELETE CASCADE,
                    carro_id            TEXT NOT NULL REFERENCES carros(id) ON DELETE CASCADE,
                    configuracao_id     TEXT NOT NULL REFERENCES configuracoes(id) ON DELETE CASCADE,
                    data                INTEGER NOT NULL,
                    pista               TEXT,
                    evento_id           TEXT,
                    sessao_id           TEXT,
                    pneu_id             TEXT,
                    piloto              TEXT,
                    melhor_volta_ms     INTEGER CHECK (melhor_volta_ms IS NULL OR melhor_volta_ms > 0),
                    media_volta_ms      INTEGER CHECK (media_volta_ms IS NULL OR media_volta_ms > 0),
                    voltas              INTEGER CHECK (voltas IS NULL OR voltas >= 0),
                    nota_curva          INTEGER CHECK (nota_curva IS NULL OR nota_curva BETWEEN 1 AND 5),
                    nota_reta           INTEGER CHECK (nota_reta IS NULL OR nota_reta BETWEEN 1 AND 5),
                    nota_frenagem       INTEGER CHECK (nota_frenagem IS NULL OR nota_frenagem BETWEEN 1 AND 5),
                    nota_aceleracao     INTEGER CHECK (nota_aceleracao IS NULL OR nota_aceleracao BETWEEN 1 AND 5),
                    texto_curva         TEXT,
                    texto_reta          TEXT,
                    texto_frenagem      TEXT,
                    texto_aceleracao    TEXT,
                    equilibrio_entrada  TEXT CHECK (equilibrio_entrada IS NULL OR equilibrio_entrada IN ('frente','neutro','traseira')),
                    equilibrio_meio     TEXT CHECK (equilibrio_meio IS NULL OR equilibrio_meio IN ('frente','neutro','traseira')),
                    equilibrio_saida    TEXT CHECK (equilibrio_saida IS NULL OR equilibrio_saida IN ('frente','neutro','traseira')),
                    temperaturas_pneu   TEXT,
                    observacao          TEXT,
                    registrado_por      TEXT,
                    created_at          INTEGER NOT NULL,
                    updated_at          INTEGER NOT NULL,
                    synced_at           INTEGER
                );
            """)
            try db.execute(sql: "CREATE INDEX IF NOT EXISTS idx_regulagem_aval_config ON regulagem_avaliacoes(configuracao_id);")
            try db.execute(sql: "CREATE INDEX IF NOT EXISTS idx_regulagem_aval_carro ON regulagem_avaliacoes(carro_id, data);")
        }

        // ═══ v41_so_o_bolinha ══════════════════════════════════
        // Flávio 09/10/2026: "limpe. somente temos o celta. que chamamos de
        // bolinha." A nuvem tinha mais 3 carros de cadastro ("Celta 1.4
        // Turismo", "Celtinha", "subaru") que desceram para o celular. A nuvem
        // limpa a parte dela (script da obra); como o pull só acrescenta ou
        // atualiza — nunca apaga —, a limpeza do celular acontece aqui, uma vez.
        m.registerMigration("v41_so_o_bolinha") { db in
            try soOBolinha(db)
        }
    }

    /// Limpeza única "só o Bolinha" (v41).
    ///   1. A sessão de 24/05 (volta real do Bubi, cadastrada no "subaru") e o
    ///      pneu michellin (usado na sessão de 16/05) passam para o Bolinha.
    ///   2. Saem os 3 carros a mais, o "Setup base" vazio de cada um e o
    ///      registro de "Apagados" deles.
    /// Fail-closed: se qualquer outro registro apontar para um carro a mais ou
    /// para um desses Setup base (dado que não existia em 09/10), ou se houver
    /// envio pendente deles, nada muda (nem a troca de carro). Quem aponta para carro/regulagem
    /// sai do próprio banco (PRAGMA), não de lista digitada.
    /// A migração roda com as ligações desligadas (GRDB, conferência no fim):
    /// por isso o Setup base é apagado explicitamente, sem contar com cascata.
    static func soOBolinha(_ db: Database) throws {
        let bolinha = "641a81e7-3192-4e68-8183-b8401f105574"
        let aMais = ["067135bb-c2b2-4be0-8625-b1aea608f2d3",   // "Celta 1.4 Turismo" (07/05)
                     "9d8b2eac-45c1-42cd-a67b-41654077f342",   // "Celtinha" (12/05)
                     "06f8b4e4-2bfa-41b0-98a9-a0bd44b7f57f"]   // "subaru" (12/05)
        let sessao2405 = "eda3da6b-262d-4839-b6f0-26a3be2891e7"
        let pneuMichelin = "43f4b3ab-8875-433a-9724-d50e004f694f"

        // O celular grava id em MAIÚSCULAS (UUID().uuidString) e a nuvem em
        // minúsculas: compara por lower() e grava na forma LOCAL.
        guard let idBolinha = try String.fetchOne(
            db, sql: "SELECT id FROM carros WHERE lower(id) = ?", arguments: [bolinha]) else { return }
        let idsAMais = try String.fetchAll(
            db, sql: "SELECT id FROM carros WHERE lower(id) IN (?, ?, ?)", arguments: StatementArguments(aMais))
        guard !idsAMais.isEmpty else { return }
        let emAMais = "(" + idsAMais.map { _ in "?" }.joined(separator: ", ") + ")"

        // Tudo ou nada: qualquer trava desfaz também a troca de carro da sessão e do pneu.
        try db.inSavepoint {
            try db.execute(sql: "UPDATE sessoes SET carro_id = ? WHERE lower(id) = ? AND carro_id IN \(emAMais)",
                           arguments: StatementArguments([idBolinha, sessao2405]) + StatementArguments(idsAMais))
            try db.execute(sql: "UPDATE pneus SET carro_id = ? WHERE lower(id) = ? AND carro_id IN \(emAMais)",
                           arguments: StatementArguments([idBolinha, pneuMichelin]) + StatementArguments(idsAMais))

            let setups = try String.fetchAll(
                db, sql: "SELECT id FROM configuracoes WHERE carro_id IN \(emAMais)", arguments: StatementArguments(idsAMais))
            let naoBase = try Int.fetchOne(
                db, sql: "SELECT count(*) FROM configuracoes WHERE carro_id IN \(emAMais) AND nome <> 'Setup base'",
                arguments: StatementArguments(idsAMais)) ?? 0
            if naoBase > 0 { return .rollback }

            let carrosLower = idsAMais.map { $0.lowercased() }
            let setupsLower = setups.map { $0.lowercased() }
            func contaApontando(_ tabela: String, _ coluna: String, _ ids: [String]) throws -> Int {
                guard !ids.isEmpty else { return 0 }
                let marcas = ids.map { _ in "?" }.joined(separator: ", ")
                return try Int.fetchOne(db, sql: "SELECT count(*) FROM \"\(tabela)\" WHERE lower(\"\(coluna)\") IN (\(marcas))",
                                        arguments: StatementArguments(ids)) ?? 0
            }
            let tabelas = try String.fetchAll(
                db, sql: "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
            for tabela in tabelas {
                var colunasCarro = Set<String>(), colunasSetup = Set<String>()
                for fk in try Row.fetchAll(db, sql: "PRAGMA foreign_key_list(\"\(tabela)\")") {
                    let alvo: String = fk["table"], de: String = fk["from"]
                    if alvo == "carros" { colunasCarro.insert(de) }
                    if alvo == "configuracoes" { colunasSetup.insert(de) }
                }
                for col in try Row.fetchAll(db, sql: "PRAGMA table_info(\"\(tabela)\")") {
                    let nome: String = col["name"]
                    if nome == "carro_id" { colunasCarro.insert(nome) }
                    if nome == "configuracao_id" { colunasSetup.insert(nome) }
                }
                if tabela == "configuracoes" { colunasCarro.remove("carro_id") }   // os próprios Setup base
                for coluna in colunasCarro {
                    if try contaApontando(tabela, coluna, carrosLower) > 0 { return .rollback }
                }
                for coluna in colunasSetup {
                    if try contaApontando(tabela, coluna, setupsLower) > 0 { return .rollback }
                }
            }
            let pendentes = carrosLower + setupsLower
            if try contaApontando("sync_queue", "row_id", pendentes) > 0 { return .rollback }

            if !setups.isEmpty {
                try db.execute(sql: "DELETE FROM configuracoes WHERE id IN (\(setups.map { _ in "?" }.joined(separator: ", ")))",
                               arguments: StatementArguments(setups))
            }
            try db.execute(sql: "DELETE FROM carros WHERE id IN \(emAMais)", arguments: StatementArguments(idsAMais))
            try db.execute(sql: "DELETE FROM item_arquivado WHERE entidade = 'carros' AND lower(item_id) IN (?, ?, ?)",
                           arguments: StatementArguments(aMais))
            return .commit
        }
    }

    // swiftlint:disable:next function_body_length
    private static func v1Initial(_ db: Database) throws {
        // ─── Workspace por time ───────────────────────────────
        try db.execute(sql: """
            CREATE TABLE times (
                id          TEXT PRIMARY KEY,
                nome        TEXT NOT NULL,
                criado_por  TEXT,
                created_at  INTEGER NOT NULL,
                updated_at  INTEGER NOT NULL,
                synced_at   INTEGER
            );
        """)

        try db.execute(sql: """
            CREATE TABLE usuarios_time (
                user_id     TEXT NOT NULL,
                time_id     TEXT NOT NULL REFERENCES times(id) ON DELETE CASCADE,
                role        TEXT NOT NULL DEFAULT 'membro' CHECK (role IN ('admin','membro')),
                created_at  INTEGER NOT NULL,
                synced_at   INTEGER,
                PRIMARY KEY (user_id, time_id)
            );
        """)

        // ─── Pista (track → layout → segment) ─────────────────
        try db.execute(sql: """
            CREATE TABLE tracks (
                id            TEXT PRIMARY KEY,
                apelido       TEXT NOT NULL,
                nome_oficial  TEXT,
                created_at    INTEGER NOT NULL,
                updated_at    INTEGER NOT NULL,
                synced_at     INTEGER
            );
        """)

        try db.execute(sql: """
            CREATE TABLE track_layouts (
                id              TEXT PRIMARY KEY,
                track_id        TEXT NOT NULL REFERENCES tracks(id) ON DELETE CASCADE,
                nome            TEXT NOT NULL,
                parciais        TEXT,
                svg_path        TEXT,
                linha_chegada   TEXT,
                created_at      INTEGER NOT NULL,
                updated_at      INTEGER NOT NULL,
                synced_at       INTEGER
            );
        """)
        try db.execute(sql: "CREATE INDEX idx_track_layouts_track ON track_layouts(track_id);")

        try db.execute(sql: """
            CREATE TABLE track_segments (
                id          TEXT PRIMARY KEY,
                layout_id   TEXT NOT NULL REFERENCES track_layouts(id) ON DELETE CASCADE,
                parcial_id  TEXT,
                ordem       INTEGER NOT NULL,
                eh_trecho   INTEGER NOT NULL DEFAULT 1,
                nome        TEXT,
                geometria   TEXT,
                created_at  INTEGER NOT NULL,
                updated_at  INTEGER NOT NULL,
                synced_at   INTEGER
            );
        """)
        try db.execute(sql: "CREATE INDEX idx_track_segments_layout ON track_segments(layout_id);")
        try db.execute(sql: "CREATE INDEX idx_track_segments_layout_ordem ON track_segments(layout_id, ordem);")

        try db.execute(sql: """
            CREATE TABLE marcos (
                id          TEXT PRIMARY KEY,
                layout_id   TEXT NOT NULL REFERENCES track_layouts(id) ON DELETE CASCADE,
                tipo        TEXT NOT NULL CHECK (tipo IN ('largada','chegada','pit-in','pit-out','sinalizacao','box')),
                posicao     TEXT NOT NULL,
                label       TEXT,
                created_at  INTEGER NOT NULL,
                updated_at  INTEGER NOT NULL,
                synced_at   INTEGER
            );
        """)
        try db.execute(sql: "CREATE INDEX idx_marcos_layout ON marcos(layout_id);")
        try db.execute(sql: "CREATE INDEX idx_marcos_tipo ON marcos(tipo);")

        try db.execute(sql: """
            CREATE TABLE retas_especiais (
                id              TEXT PRIMARY KEY,
                time_id         TEXT REFERENCES times(id) ON DELETE CASCADE,
                track_id        TEXT NOT NULL REFERENCES tracks(id) ON DELETE CASCADE,
                segment_id      TEXT NOT NULL REFERENCES track_segments(id) ON DELETE CASCADE,
                tempo_medio_ms  INTEGER,
                auto_detectada  INTEGER NOT NULL DEFAULT 0,
                created_at      INTEGER NOT NULL,
                updated_at      INTEGER NOT NULL,
                synced_at       INTEGER
            );
        """)
        try db.execute(sql: "CREATE INDEX idx_retas_track ON retas_especiais(track_id);")
        try db.execute(sql: "CREATE INDEX idx_retas_segment ON retas_especiais(segment_id);")

        // ─── Garagem ──────────────────────────────────────────
        try db.execute(sql: """
            CREATE TABLE carros (
                id                 TEXT PRIMARY KEY,
                time_id            TEXT NOT NULL REFERENCES times(id) ON DELETE CASCADE,
                apelido            TEXT NOT NULL,
                modelo             TEXT,
                categoria          TEXT,
                cor                TEXT,
                fonte_temperatura  TEXT NOT NULL DEFAULT 'motor' CHECK (fonte_temperatura IN ('motor','pneu','ambos')),
                created_at         INTEGER NOT NULL,
                updated_at         INTEGER NOT NULL,
                synced_at          INTEGER
            );
        """)
        try db.execute(sql: "CREATE INDEX idx_carros_time ON carros(time_id);")

        try db.execute(sql: """
            CREATE TABLE configuracoes (
                id                       TEXT PRIMARY KEY,
                time_id                  TEXT NOT NULL REFERENCES times(id) ON DELETE CASCADE,
                carro_id                 TEXT NOT NULL REFERENCES carros(id) ON DELETE CASCADE,
                nome                     TEXT,
                data_aplicacao           INTEGER,
                overrides                TEXT,
                temperatura_ideal_range  TEXT,
                created_at               INTEGER NOT NULL,
                updated_at               INTEGER NOT NULL,
                synced_at                INTEGER
            );
        """)
        try db.execute(sql: "CREATE INDEX idx_configuracoes_carro ON configuracoes(carro_id);")
        try db.execute(sql: "CREATE INDEX idx_configuracoes_time ON configuracoes(time_id);")

        try db.execute(sql: """
            CREATE TABLE pilotos (
                id          TEXT PRIMARY KEY,
                time_id     TEXT NOT NULL REFERENCES times(id) ON DELETE CASCADE,
                nome        TEXT NOT NULL,
                user_id     TEXT,
                created_at  INTEGER NOT NULL,
                updated_at  INTEGER NOT NULL,
                synced_at   INTEGER
            );
        """)
        try db.execute(sql: "CREATE INDEX idx_pilotos_time ON pilotos(time_id);")

        try db.execute(sql: """
            CREATE TABLE passageiros (
                id          TEXT PRIMARY KEY,
                time_id     TEXT NOT NULL REFERENCES times(id) ON DELETE CASCADE,
                nome        TEXT NOT NULL,
                created_at  INTEGER NOT NULL,
                updated_at  INTEGER NOT NULL,
                synced_at   INTEGER
            );
        """)
        try db.execute(sql: "CREATE INDEX idx_passageiros_time ON passageiros(time_id);")

        try db.execute(sql: """
            CREATE TABLE pneus (
                id          TEXT PRIMARY KEY,
                time_id     TEXT NOT NULL REFERENCES times(id) ON DELETE CASCADE,
                carro_id    TEXT NOT NULL REFERENCES carros(id) ON DELETE CASCADE,
                marca       TEXT,
                modelo      TEXT,
                medida      TEXT,
                composto    TEXT,
                ciclos      INTEGER DEFAULT 0,
                created_at  INTEGER NOT NULL,
                updated_at  INTEGER NOT NULL,
                synced_at   INTEGER
            );
        """)
        try db.execute(sql: "CREATE INDEX idx_pneus_carro ON pneus(carro_id);")
        try db.execute(sql: "CREATE INDEX idx_pneus_time ON pneus(time_id);")

        try db.execute(sql: """
            CREATE TABLE combustiveis (
                id          TEXT PRIMARY KEY,
                time_id     TEXT NOT NULL REFERENCES times(id) ON DELETE CASCADE,
                nome        TEXT NOT NULL,
                tipo        TEXT,
                octanagem   REAL,
                created_at  INTEGER NOT NULL,
                updated_at  INTEGER NOT NULL,
                synced_at   INTEGER
            );
        """)
        try db.execute(sql: "CREATE INDEX idx_combustiveis_time ON combustiveis(time_id);")

        // ─── Eventos / sessões / voltas / executions ──────────
        try db.execute(sql: """
            CREATE TABLE eventos (
                id            TEXT PRIMARY KEY,
                time_id       TEXT NOT NULL REFERENCES times(id) ON DELETE CASCADE,
                track_id      TEXT REFERENCES tracks(id) ON DELETE SET NULL,
                tipo          TEXT,
                data_evento   INTEGER NOT NULL,
                status        TEXT DEFAULT 'planejado',
                created_at    INTEGER NOT NULL,
                updated_at    INTEGER NOT NULL,
                synced_at     INTEGER
            );
        """)
        try db.execute(sql: "CREATE INDEX idx_eventos_time ON eventos(time_id);")
        try db.execute(sql: "CREATE INDEX idx_eventos_data ON eventos(data_evento);")

        try db.execute(sql: """
            CREATE TABLE sessoes (
                id                  TEXT PRIMARY KEY,
                time_id             TEXT NOT NULL REFERENCES times(id) ON DELETE CASCADE,
                evento_id           TEXT REFERENCES eventos(id) ON DELETE SET NULL,
                carro_id            TEXT REFERENCES carros(id) ON DELETE SET NULL,
                piloto_id           TEXT REFERENCES pilotos(id) ON DELETE SET NULL,
                configuracao_id     TEXT REFERENCES configuracoes(id) ON DELETE SET NULL,
                status              TEXT DEFAULT 'planejada',
                data_inicio         INTEGER,
                data_fim            INTEGER,
                voltas_planejadas   INTEGER CHECK (voltas_planejadas IS NULL OR voltas_planejadas >= 1),
                objetivo            TEXT,
                created_at          INTEGER NOT NULL,
                updated_at          INTEGER NOT NULL,
                synced_at           INTEGER
            );
        """)
        try db.execute(sql: "CREATE INDEX idx_sessoes_time ON sessoes(time_id);")
        try db.execute(sql: "CREATE INDEX idx_sessoes_evento ON sessoes(evento_id);")
        try db.execute(sql: "CREATE INDEX idx_sessoes_carro ON sessoes(carro_id);")

        try db.execute(sql: """
            CREATE TABLE voltas (
                id                  TEXT PRIMARY KEY,
                time_id             TEXT NOT NULL REFERENCES times(id) ON DELETE CASCADE,
                sessao_id           TEXT NOT NULL REFERENCES sessoes(id) ON DELETE CASCADE,
                numero              INTEGER NOT NULL,
                tempo_ms            INTEGER,
                tempos_por_parcial  TEXT,
                valida              INTEGER DEFAULT 1,
                motivo_invalidacao  TEXT,
                inicio_at           INTEGER,
                created_at          INTEGER NOT NULL,
                updated_at          INTEGER NOT NULL,
                synced_at           INTEGER
            );
        """)
        try db.execute(sql: "CREATE INDEX idx_voltas_sessao ON voltas(sessao_id);")
        try db.execute(sql: "CREATE INDEX idx_voltas_sessao_numero ON voltas(sessao_id, numero);")

        try db.execute(sql: """
            CREATE TABLE segment_executions (
                id              TEXT PRIMARY KEY,
                time_id         TEXT NOT NULL REFERENCES times(id) ON DELETE CASCADE,
                sessao_id       TEXT NOT NULL REFERENCES sessoes(id) ON DELETE CASCADE,
                volta_id        TEXT NOT NULL REFERENCES voltas(id) ON DELETE CASCADE,
                segment_id      TEXT REFERENCES track_segments(id) ON DELETE SET NULL,
                tempo_ms        INTEGER,
                velocidade_max  REAL,
                created_at      INTEGER NOT NULL,
                synced_at       INTEGER
            );
        """)
        try db.execute(sql: "CREATE INDEX idx_segexec_sessao ON segment_executions(sessao_id);")
        try db.execute(sql: "CREATE INDEX idx_segexec_volta ON segment_executions(volta_id);")

        // ─── Telemetria append-only (ADR-014: SEM synced_at) ──
        try db.execute(sql: """
            CREATE TABLE telemetry_samples (
                id            INTEGER PRIMARY KEY AUTOINCREMENT,
                time_id       TEXT NOT NULL REFERENCES times(id) ON DELETE CASCADE,
                sessao_id     TEXT NOT NULL REFERENCES sessoes(id) ON DELETE CASCADE,
                seq           INTEGER NOT NULL,
                t             INTEGER NOT NULL,
                t_mono        REAL,
                payload       TEXT NOT NULL,
                uploaded_at   INTEGER
            );
        """)
        try db.execute(sql: "CREATE INDEX idx_telemetry_sessao_seq ON telemetry_samples(sessao_id, seq);")
        try db.execute(sql: "CREATE INDEX idx_telemetry_sessao_t ON telemetry_samples(sessao_id, t);")

        // ─── Mensagens / troféus ──────────────────────────────
        try db.execute(sql: """
            CREATE TABLE mensagens (
                id              TEXT PRIMARY KEY,
                time_id         TEXT NOT NULL REFERENCES times(id) ON DELETE CASCADE,
                sessao_id       TEXT REFERENCES sessoes(id) ON DELETE CASCADE,
                tipo            TEXT NOT NULL,
                origem          TEXT,
                texto           TEXT NOT NULL,
                visivel_no_box  INTEGER NOT NULL DEFAULT 1,
                enviada_em      INTEGER NOT NULL,
                created_at      INTEGER NOT NULL,
                synced_at       INTEGER
            );
        """)
        try db.execute(sql: "CREATE INDEX idx_mensagens_sessao ON mensagens(sessao_id);")
        try db.execute(sql: "CREATE INDEX idx_mensagens_time_enviada ON mensagens(time_id, enviada_em DESC);")

        try db.execute(sql: """
            CREATE TABLE trofeus_ganhos (
                id          TEXT PRIMARY KEY,
                time_id     TEXT NOT NULL REFERENCES times(id) ON DELETE CASCADE,
                piloto_id   TEXT NOT NULL REFERENCES pilotos(id) ON DELETE CASCADE,
                sessao_id   TEXT REFERENCES sessoes(id) ON DELETE SET NULL,
                trofeu_id   TEXT NOT NULL,
                ganho_em    INTEGER NOT NULL,
                metadados   TEXT,
                created_at  INTEGER NOT NULL,
                synced_at   INTEGER
            );
        """)
        try db.execute(sql: "CREATE INDEX idx_trofeus_piloto ON trofeus_ganhos(piloto_id);")
        try db.execute(sql: "CREATE INDEX idx_trofeus_time ON trofeus_ganhos(time_id);")

        // ─── sync_queue local ────────────────────────────────
        // Replay pendente de mutações locais que ainda não foram sincronizadas
        // pro Supabase. Drainer (Sprint 1A.6) consome por (table_name, row_id).
        try db.execute(sql: """
            CREATE TABLE sync_queue (
                id           INTEGER PRIMARY KEY AUTOINCREMENT,
                table_name   TEXT NOT NULL,
                row_id       TEXT NOT NULL,
                op           TEXT NOT NULL CHECK (op IN ('insert','update','delete')),
                payload      TEXT,
                attempts     INTEGER NOT NULL DEFAULT 0,
                created_at   INTEGER NOT NULL
            );
        """)
        try db.execute(sql: "CREATE INDEX idx_syncq_table_row ON sync_queue(table_name, row_id);")
        try db.execute(sql: "CREATE INDEX idx_syncq_created ON sync_queue(created_at);")
    }
}
