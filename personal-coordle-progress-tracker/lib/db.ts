import { createClient, type Client } from "@libsql/client";

let _client: Client | null = null;
let _tableReady = false;

function getClient(): Client {
  if (!_client) {
    const url = process.env.TURSO_DATABASE_URL ?? "file:data/coordle.db";
    const authToken = process.env.TURSO_AUTH_TOKEN;
    _client = createClient({ url, authToken });
  }
  return _client;
}

async function getDb(): Promise<Client> {
  const client = getClient();
  if (!_tableReady) {
    await client.execute(`
      CREATE TABLE IF NOT EXISTS score_entries (
        id            INTEGER PRIMARY KEY AUTOINCREMENT,
        recorded_at   TEXT NOT NULL,
        monk_score    INTEGER NOT NULL,
        sushi_score   INTEGER NOT NULL,
        pathiri_score INTEGER NOT NULL,
        note          TEXT
      )
    `);
    _tableReady = true;
  }
  return client;
}

export interface ScoreEntry {
  id: number;
  recorded_at: string;
  monk_score: number;
  sushi_score: number;
  pathiri_score: number;
  note: string | null;
}

type Row = Record<string, string | number | bigint | ArrayBuffer | null>;

function rowToEntry(row: Row): ScoreEntry {
  return {
    id: Number(row.id),
    recorded_at: row.recorded_at as string,
    monk_score: Number(row.monk_score),
    sushi_score: Number(row.sushi_score),
    pathiri_score: Number(row.pathiri_score),
    note: (row.note as string | null) ?? null,
  };
}

export async function insertEntry(
  monk_score: number,
  sushi_score: number,
  pathiri_score: number,
  note?: string
): Promise<ScoreEntry> {
  const client = await getDb();
  const recorded_at = new Date().toISOString();
  const result = await client.execute({
    sql: `INSERT INTO score_entries (recorded_at, monk_score, sushi_score, pathiri_score, note) VALUES (?, ?, ?, ?, ?)`,
    args: [recorded_at, monk_score, sushi_score, pathiri_score, note ?? null],
  });
  return { id: Number(result.lastInsertRowid), recorded_at, monk_score, sushi_score, pathiri_score, note: note ?? null };
}

export async function getAllEntries(): Promise<ScoreEntry[]> {
  const client = await getDb();
  const result = await client.execute("SELECT * FROM score_entries ORDER BY recorded_at ASC");
  return result.rows.map((r) => rowToEntry(r as Row));
}

export async function getLatestEntry(): Promise<ScoreEntry | null> {
  const client = await getDb();
  const result = await client.execute("SELECT * FROM score_entries ORDER BY recorded_at DESC LIMIT 1");
  return result.rows.length > 0 ? rowToEntry(result.rows[0] as Row) : null;
}

export async function getRecentEntries(limit: number): Promise<ScoreEntry[]> {
  const client = await getDb();
  const result = await client.execute({
    sql: "SELECT * FROM score_entries ORDER BY recorded_at DESC LIMIT ?",
    args: [limit],
  });
  return result.rows.map((r) => rowToEntry(r as Row));
}

export async function updateEntry(
  id: number,
  monk_score: number,
  sushi_score: number,
  pathiri_score: number,
  note: string | null
): Promise<ScoreEntry | null> {
  const client = await getDb();
  await client.execute({
    sql: `UPDATE score_entries SET monk_score = ?, sushi_score = ?, pathiri_score = ?, note = ? WHERE id = ?`,
    args: [monk_score, sushi_score, pathiri_score, note, id],
  });
  const result = await client.execute({
    sql: "SELECT * FROM score_entries WHERE id = ?",
    args: [id],
  });
  return result.rows.length > 0 ? rowToEntry(result.rows[0] as Row) : null;
}

export async function deleteEntry(id: number): Promise<boolean> {
  const client = await getDb();
  const result = await client.execute({
    sql: "DELETE FROM score_entries WHERE id = ?",
    args: [id],
  });
  return result.rowsAffected > 0;
}
