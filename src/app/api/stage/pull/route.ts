import { ok } from "@/lib/http";
import { CHANNEL_RE, relayPool } from "@/lib/stageRelay";

export const dynamic = "force-dynamic";

/** The studio polls: events after `after` (or just the newest id when after < 0, so it starts empty). */
export async function GET(req: Request) {
  const u = new URL(req.url);
  const channel = u.searchParams.get("channel") ?? "";
  const after = Number(u.searchParams.get("after") ?? "-1");
  if (!CHANNEL_RE.test(channel) || !Number.isFinite(after)) return ok({ error: "bad" }, { status: 400 });
  const p = relayPool();
  if (after < 0) {
    const r = await p.query("select coalesce(max(id),0) m from stage_events where channel=$1", [channel]);
    return ok({ last: Number(r.rows[0].m), events: [] });
  }
  const r = await p.query(
    "select id, event, payload from stage_events where channel=$1 and id>$2 order by id limit 150",
    [channel, after],
  );
  const events = r.rows.map((x) => ({ event: x.event as string, payload: x.payload }));
  return ok({ last: r.rows.length ? Number(r.rows[r.rows.length - 1].id) : after, events });
}
