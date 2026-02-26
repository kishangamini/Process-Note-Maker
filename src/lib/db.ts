import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import type { ProcessNote, Version, Question, CostEntry, CostSummary, AppSettings } from '@/types';

const DB_DIR  = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'process_notes.db');

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (_db) return _db;
  if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });

  _db = new Database(DB_PATH);
  _db.pragma('journal_mode = WAL');
  _db.pragma('foreign_keys = ON');
  initSchema(_db);
  return _db;
}

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS process_notes (
      id                   TEXT PRIMARY KEY,
      title                TEXT NOT NULL,
      context_type         TEXT DEFAULT 'other',
      context_description  TEXT DEFAULT '',
      company              TEXT DEFAULT '',
      department           TEXT DEFAULT '',
      process_owner        TEXT DEFAULT '',
      reviewer             TEXT DEFAULT '',
      status               TEXT DEFAULT 'draft',
      raw_input            TEXT DEFAULT '',
      executive_summary    TEXT DEFAULT '',
      scope                TEXT DEFAULT '',
      objectives           TEXT DEFAULT '',
      process_context      TEXT DEFAULT '',
      steps                TEXT DEFAULT '[]',
      key_controls         TEXT DEFAULT '[]',
      risks                TEXT DEFAULT '[]',
      dependencies         TEXT DEFAULT '[]',
      open_items           TEXT DEFAULT '[]',
      flow_diagram         TEXT,
      created_by           TEXT DEFAULT 'Admin',
      created_at           DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at           DATETIME DEFAULT CURRENT_TIMESTAMP,
      current_version      INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS versions (
      id               TEXT PRIMARY KEY,
      process_note_id  TEXT NOT NULL,
      version_number   INTEGER NOT NULL,
      title            TEXT DEFAULT '',
      executive_summary TEXT DEFAULT '',
      scope            TEXT DEFAULT '',
      objectives       TEXT DEFAULT '',
      process_context  TEXT DEFAULT '',
      steps            TEXT DEFAULT '[]',
      key_controls     TEXT DEFAULT '[]',
      risks            TEXT DEFAULT '[]',
      dependencies     TEXT DEFAULT '[]',
      open_items       TEXT DEFAULT '[]',
      flow_diagram     TEXT,
      change_summary   TEXT DEFAULT '',
      changed_by       TEXT DEFAULT 'Admin',
      changed_at       DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (process_note_id) REFERENCES process_notes(id)
    );

    CREATE TABLE IF NOT EXISTS questions (
      id               TEXT PRIMARY KEY,
      process_note_id  TEXT NOT NULL,
      question         TEXT NOT NULL,
      category         TEXT DEFAULT 'general',
      priority         TEXT DEFAULT 'medium',
      context          TEXT DEFAULT '',
      answer           TEXT,
      status           TEXT DEFAULT 'pending',
      asked_at         DATETIME DEFAULT CURRENT_TIMESTAMP,
      answered_at      DATETIME,
      FOREIGN KEY (process_note_id) REFERENCES process_notes(id)
    );

    CREATE TABLE IF NOT EXISTS cost_entries (
      id                  TEXT PRIMARY KEY,
      process_note_id     TEXT,
      operation           TEXT NOT NULL,
      model               TEXT NOT NULL,
      input_tokens        INTEGER DEFAULT 0,
      output_tokens       INTEGER DEFAULT 0,
      usd_cost            REAL DEFAULT 0,
      inr_cost            REAL DEFAULT 0,
      exchange_rate       REAL DEFAULT 84.5,
      input_cost_per_1m   REAL DEFAULT 3,
      output_cost_per_1m  REAL DEFAULT 15,
      created_at          DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS settings (
      key   TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_versions_note  ON versions(process_note_id);
    CREATE INDEX IF NOT EXISTS idx_questions_note ON questions(process_note_id);
    CREATE INDEX IF NOT EXISTS idx_costs_note     ON cost_entries(process_note_id);
    CREATE INDEX IF NOT EXISTS idx_costs_date     ON cost_entries(created_at);
  `);
}

// ─── Process Notes ─────────────────────────────────────────────────────────────

function rowToNote(row: Record<string, unknown>): ProcessNote {
  return {
    id:                 row.id as string,
    title:              row.title as string,
    contextType:        row.context_type as ProcessNote['contextType'],
    contextDescription: row.context_description as string,
    company:            row.company as string,
    department:         row.department as string,
    processOwner:       row.process_owner as string,
    reviewer:           row.reviewer as string,
    status:             row.status as ProcessNote['status'],
    rawInput:           row.raw_input as string,
    content: (row.executive_summary || row.steps) ? {
      executiveSummary: row.executive_summary as string,
      scope:            row.scope as string,
      objectives:       row.objectives as string,
      processContext:   row.process_context as string,
      steps:            JSON.parse(row.steps as string || '[]'),
      keyControls:      JSON.parse(row.key_controls as string || '[]'),
      risks:            JSON.parse(row.risks as string || '[]'),
      dependencies:     JSON.parse(row.dependencies as string || '[]'),
      openItems:        JSON.parse(row.open_items as string || '[]'),
    } : null,
    flowDiagram:    row.flow_diagram as string | null,
    createdBy:      row.created_by as string,
    createdAt:      row.created_at as string,
    updatedAt:      row.updated_at as string,
    currentVersion: row.current_version as number,
  };
}

export const db = {
  // ── Process Notes ──────────────────────────────────────────────────────
  listNotes(): ProcessNote[] {
    const rows = getDb().prepare('SELECT * FROM process_notes ORDER BY updated_at DESC').all();
    return (rows as Record<string, unknown>[]).map(rowToNote);
  },

  getNote(id: string): ProcessNote | null {
    const row = getDb().prepare('SELECT * FROM process_notes WHERE id = ?').get(id);
    return row ? rowToNote(row as Record<string, unknown>) : null;
  },

  createNote(data: Omit<ProcessNote, 'content' | 'flowDiagram' | 'createdAt' | 'updatedAt' | 'currentVersion'>): void {
    getDb().prepare(`
      INSERT INTO process_notes
        (id, title, context_type, context_description, company, department,
         process_owner, reviewer, status, raw_input, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      data.id, data.title, data.contextType, data.contextDescription,
      data.company, data.department, data.processOwner, data.reviewer,
      data.status, data.rawInput, data.createdBy,
    );
  },

  updateNoteContent(id: string, content: ProcessNote['content'], flowDiagram: string | null, status: string): void {
    const c = content;
    getDb().prepare(`
      UPDATE process_notes SET
        executive_summary = ?, scope = ?, objectives = ?, process_context = ?,
        steps = ?, key_controls = ?, risks = ?, dependencies = ?, open_items = ?,
        flow_diagram = ?, status = ?, updated_at = CURRENT_TIMESTAMP,
        current_version = current_version + 1
      WHERE id = ?
    `).run(
      c?.executiveSummary ?? '', c?.scope ?? '', c?.objectives ?? '', c?.processContext ?? '',
      JSON.stringify(c?.steps ?? []), JSON.stringify(c?.keyControls ?? []),
      JSON.stringify(c?.risks ?? []), JSON.stringify(c?.dependencies ?? []),
      JSON.stringify(c?.openItems ?? []),
      flowDiagram, status, id,
    );
  },

  updateNoteStatus(id: string, status: string): void {
    getDb().prepare('UPDATE process_notes SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(status, id);
  },

  deleteNote(id: string): void {
    const d = getDb();
    d.prepare('DELETE FROM questions WHERE process_note_id = ?').run(id);
    d.prepare('DELETE FROM versions WHERE process_note_id = ?').run(id);
    d.prepare('DELETE FROM cost_entries WHERE process_note_id = ?').run(id);
    d.prepare('DELETE FROM process_notes WHERE id = ?').run(id);
  },

  // ── Versions ───────────────────────────────────────────────────────────
  listVersions(processNoteId: string): Version[] {
    const rows = getDb().prepare(
      'SELECT * FROM versions WHERE process_note_id = ? ORDER BY version_number DESC'
    ).all(processNoteId) as Record<string, unknown>[];
    return rows.map(r => ({
      id:            r.id as string,
      processNoteId: r.process_note_id as string,
      versionNumber: r.version_number as number,
      title:         r.title as string,
      content: {
        executiveSummary: r.executive_summary as string,
        scope:            r.scope as string,
        objectives:       r.objectives as string,
        processContext:   r.process_context as string,
        steps:            JSON.parse(r.steps as string || '[]'),
        keyControls:      JSON.parse(r.key_controls as string || '[]'),
        risks:            JSON.parse(r.risks as string || '[]'),
        dependencies:     JSON.parse(r.dependencies as string || '[]'),
        openItems:        JSON.parse(r.open_items as string || '[]'),
      },
      flowDiagram:   r.flow_diagram as string | null,
      changeSummary: r.change_summary as string,
      changedBy:     r.changed_by as string,
      changedAt:     r.changed_at as string,
    }));
  },

  saveVersion(v: Omit<Version, 'changedAt'>): void {
    const c = v.content;
    getDb().prepare(`
      INSERT INTO versions
        (id, process_note_id, version_number, title, executive_summary, scope, objectives,
         process_context, steps, key_controls, risks, dependencies, open_items,
         flow_diagram, change_summary, changed_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      v.id, v.processNoteId, v.versionNumber, v.title,
      c.executiveSummary, c.scope, c.objectives, c.processContext,
      JSON.stringify(c.steps), JSON.stringify(c.keyControls),
      JSON.stringify(c.risks), JSON.stringify(c.dependencies), JSON.stringify(c.openItems),
      v.flowDiagram, v.changeSummary, v.changedBy,
    );
  },

  // ── Questions ──────────────────────────────────────────────────────────
  listQuestions(processNoteId: string): Question[] {
    const rows = getDb().prepare(
      'SELECT * FROM questions WHERE process_note_id = ? ORDER BY asked_at ASC'
    ).all(processNoteId) as Record<string, unknown>[];
    return rows.map(r => ({
      id:            r.id as string,
      processNoteId: r.process_note_id as string,
      question:      r.question as string,
      category:      r.category as string,
      priority:      r.priority as Question['priority'],
      context:       r.context as string,
      answer:        r.answer as string | null,
      status:        r.status as Question['status'],
      askedAt:       r.asked_at as string,
      answeredAt:    r.answered_at as string | null,
    }));
  },

  insertQuestion(q: { id: string; processNoteId: string; question: string; category: string; priority: string; context: string }): void {
    getDb().prepare(`
      INSERT INTO questions (id, process_note_id, question, category, priority, context)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(q.id, q.processNoteId, q.question, q.category, q.priority, q.context);
  },

  answerQuestion(id: string, answer: string): void {
    getDb().prepare(`
      UPDATE questions SET answer = ?, status = 'answered', answered_at = CURRENT_TIMESTAMP WHERE id = ?
    `).run(answer, id);
  },

  skipQuestion(id: string): void {
    getDb().prepare("UPDATE questions SET status = 'skipped' WHERE id = ?").run(id);
  },

  // ── Cost Entries ───────────────────────────────────────────────────────
  insertCost(c: Omit<CostEntry, 'createdAt'>): void {
    getDb().prepare(`
      INSERT INTO cost_entries
        (id, process_note_id, operation, model, input_tokens, output_tokens,
         usd_cost, inr_cost, exchange_rate, input_cost_per_1m, output_cost_per_1m)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      c.id, c.processNoteId, c.operation, c.model,
      c.inputTokens, c.outputTokens, c.usdCost, c.inrCost,
      c.exchangeRate, c.inputCostPer1M, c.outputCostPer1M,
    );
  },

  listCosts(processNoteId?: string): CostEntry[] {
    const rows = processNoteId
      ? getDb().prepare('SELECT * FROM cost_entries WHERE process_note_id = ? ORDER BY created_at DESC').all(processNoteId)
      : getDb().prepare('SELECT * FROM cost_entries ORDER BY created_at DESC').all();
    return (rows as Record<string, unknown>[]).map(r => ({
      id:              r.id as string,
      processNoteId:   r.process_note_id as string | null,
      operation:       r.operation as string,
      model:           r.model as string,
      inputTokens:     r.input_tokens as number,
      outputTokens:    r.output_tokens as number,
      usdCost:         r.usd_cost as number,
      inrCost:         r.inr_cost as number,
      exchangeRate:    r.exchange_rate as number,
      inputCostPer1M:  r.input_cost_per_1m as number,
      outputCostPer1M: r.output_cost_per_1m as number,
      createdAt:       r.created_at as string,
    }));
  },

  getCostSummary(): CostSummary {
    const d = getDb();

    const now   = new Date();
    const month = now.toISOString().slice(0, 7);          // YYYY-MM

    // Indian FY: April 1 – March 31
    const fyYear  = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
    const fyStart = `${fyYear}-04-01`;
    const fyEnd   = `${fyYear + 1}-03-31`;

    const total   = d.prepare('SELECT SUM(usd_cost) as u, SUM(inr_cost) as i, SUM(input_tokens) as it, SUM(output_tokens) as ot, COUNT(*) as n FROM cost_entries').get() as Record<string, number>;
    const monthly = d.prepare("SELECT SUM(usd_cost) as u, SUM(inr_cost) as i FROM cost_entries WHERE strftime('%Y-%m', created_at) = ?").get(month) as Record<string, number>;
    const fy      = d.prepare("SELECT SUM(usd_cost) as u, SUM(inr_cost) as i FROM cost_entries WHERE date(created_at) BETWEEN ? AND ?").get(fyStart, fyEnd) as Record<string, number>;
    const latest  = d.prepare('SELECT exchange_rate FROM cost_entries ORDER BY created_at DESC LIMIT 1').get() as Record<string, number> | undefined;

    return {
      totalUsd:          total?.u    ?? 0,
      totalInr:          total?.i    ?? 0,
      totalInputTokens:  total?.it   ?? 0,
      totalOutputTokens: total?.ot   ?? 0,
      monthlyUsd:        monthly?.u  ?? 0,
      monthlyInr:        monthly?.i  ?? 0,
      fyUsd:             fy?.u       ?? 0,
      fyInr:             fy?.i       ?? 0,
      latestExchangeRate: latest?.exchange_rate ?? 84.5,
      entryCount:        total?.n    ?? 0,
    };
  },

  // ── Settings ───────────────────────────────────────────────────────────
  getSetting(key: string): string | null {
    const row = getDb().prepare('SELECT value FROM settings WHERE key = ?').get(key) as { value: string } | undefined;
    return row?.value ?? null;
  },

  setSetting(key: string, value: string): void {
    getDb().prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run(key, value);
  },

  getSettings(): AppSettings {
    const d = getDb();
    const get = (k: string) => (d.prepare('SELECT value FROM settings WHERE key = ?').get(k) as { value: string } | undefined)?.value ?? '';
    return {
      anthropicApiKey: get('anthropicApiKey'),
      userName:        get('userName') || 'Admin',
      companyName:     get('companyName') || '',
      defaultModel:    get('defaultModel') || 'claude-sonnet-4-6',
    };
  },

  saveSettings(s: AppSettings): void {
    const d = getDb();
    for (const [k, v] of Object.entries(s)) {
      d.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run(k, v as string);
    }
  },
};
