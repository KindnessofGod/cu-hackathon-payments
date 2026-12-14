import { ok } from "@/lib/http";
import { CHANNEL_RE, relayPool } from "@/lib/stageRelay";

export const dynamic = "force-dynamic";

/** The customer's device pushes a batch of studio events. The secret channel name is the credential. */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as { channel?: string; events?: { event: string; payload: unknown }[] } | null;
  if (!b?.channel || !CHANNEL_RE.test(b.channel) || !Array.isArray(b.events)) return ok({ error: "bad" }, { status: 400 });
  const ev = b.events.slice(0, 100);
  if (!ev.length) return ok({ n: 0 });
  const p = relayPool();
  await p.query(
    "insert into stage_events (channel, event, payload) select $1, e->>'event', e->'payload' from jsonb_array_elements($2::jsonb) e",
    [b.channel, JSON.stringify(ev)],
  );
  if (Math.random() < 0.05) await p.query("delete from stage_events where ts < now() - interval '2 minutes'");
  return ok({ n: ev.length });
}
