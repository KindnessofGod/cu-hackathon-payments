import { Pool } from "pg";

// Studio feed relay on our own Postgres (no Supabase Realtime): devices push batches, the studio polls.
let pool: Pool | null = null;
export function relayPool(): Pool {
  pool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 2, ssl: { rejectUnauthorized: false } });
  return pool;
}
export const CHANNEL_RE = /^live-[a-zA-Z0-9]{8,64}$/;
