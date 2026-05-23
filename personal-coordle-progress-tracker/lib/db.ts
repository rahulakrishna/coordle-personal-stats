import Database from "better-sqlite3";
import path from "path";

const DB_PATH = path.join(process.cwd(), "data", "coordle.db");

let db: Database.Database | null = null;

function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    db.exec(`
      CREATE TABLE IF NOT EXISTS score_entries (
        id            INTEGER PRIMARY KEY AUTOINCREMENT,
        recorded_at   TEXT NOT NULL,
        monk_score    INTEGER NOT NULL,
        sushi_score   INTEGER NOT NULL,
        pathiri_score INTEGER NOT NULL,
        note          TEXT
      )
    `);
  }
  return db;
}

export interface ScoreEntry {
  id: number;
  recorded_at: string;
  monk_score: number;
  sushi_score: number;
  pathiri_score: number;
  note: string | null;
}

export function insertEntry(
  monk_score: number,
  sushi_score: number,
  pathiri_score: number,
  note?: string
): ScoreEntry {
  const d = getDb();
  const recorded_at = new Date().toISOString();
  const stmt = d.prepare(`
    INSERT INTO score_entries (recorded_at, monk_score, sushi_score, pathiri_score, note)
    VALUES (?, ?, ?, ?, ?)
  `);
  const result = stmt.run(recorded_at, monk_score, sushi_score, pathiri_score, note ?? null);
  return { id: result.lastInsertRowid as number, recorded_at, monk_score, sushi_score, pathiri_score, note: note ?? null };
}

export function getAllEntries(): ScoreEntry[] {
  const d = getDb();
  return d.prepare("SELECT * FROM score_entries ORDER BY recorded_at ASC").all() as ScoreEntry[];
}

export function getLatestEntry(): ScoreEntry | null {
  const d = getDb();
  return (d.prepare("SELECT * FROM score_entries ORDER BY recorded_at DESC LIMIT 1").get() as ScoreEntry) ?? null;
}

export function getRecentEntries(limit: number): ScoreEntry[] {
  const d = getDb();
  return d.prepare("SELECT * FROM score_entries ORDER BY recorded_at DESC LIMIT ?").all(limit) as ScoreEntry[];
}

export function updateEntry(
  id: number,
  monk_score: number,
  sushi_score: number,
  pathiri_score: number,
  note: string | null
): ScoreEntry | null {
  const d = getDb();
  d.prepare(`
    UPDATE score_entries SET monk_score = ?, sushi_score = ?, pathiri_score = ?, note = ? WHERE id = ?
  `).run(monk_score, sushi_score, pathiri_score, note, id);
  return (d.prepare("SELECT * FROM score_entries WHERE id = ?").get(id) as ScoreEntry) ?? null;
}

export function deleteEntry(id: number): boolean {
  const d = getDb();
  const result = d.prepare("DELETE FROM score_entries WHERE id = ?").run(id);
  return result.changes > 0;
}
