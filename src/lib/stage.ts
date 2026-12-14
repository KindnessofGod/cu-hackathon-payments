"use client";
// The studio feed. The customer's device (in stage mode) sends what is happening — the request, the
// spoken words, a live copy of its screen and the agent's own voice audio — over a Supabase Realtime
// broadcast channel; /stage in the studio draws it. Nothing is stored. The channel name is a secret the
// server gives only to the customer's device and to devices holding the merchant key (/api/stage), so a
// stranger can neither watch nor inject anything into the studio screen.

export type StageEvent = "snap" | "mode" | "lines" | "audio" | "flush" | "level" | "prompt" | "ding" | "dom" | "head" | "scroll" | "finger" | "mdom" | "mhead" | "mscroll";

/** The one studio channel: payalone.vercel.app/stage always shows the device that is in stage mode. */
export const LIVE_KEY = "live";

/** Asks the server for the studio channel's secret name. Null when this device may not use it. */
export async function stageChannelName(): Promise<{ channel: string } | { error: string; locked: boolean }> {
  try {
    const key = new URLSearchParams(window.location.search).get("key");
    const r = await fetch(`/api/stage${key ? `?key=${encodeURIComponent(key)}` : ""}`, { cache: "no-store" });
    const d = (await r.json().catch(() => null)) as { channel?: string; error?: { message?: string } } | null;
    if (r.ok && d?.channel) return { channel: d.channel };
    return { error: d?.error?.message ?? `HTTP ${r.status}`, locked: r.status === 403 };
  } catch {
    return { error: "offline", locked: false };
  }
}

let out: { key: string; channel: string | null; ready: boolean; status: string; q: { event: string; payload: unknown }[]; timer: ReturnType<typeof setInterval> | null } | null = null;

const COALESCE = new Set(["level", "dom", "head", "scroll", "snap", "mode", "prompt", "mdom", "mhead", "mscroll"]);

async function flush(me: NonNullable<typeof out>) {
  if (!me.channel || !me.q.length) return;
  const batch = me.q.splice(0, me.q.length);
  try {
    const r = await fetch("/api/stage/push", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ channel: me.channel, events: batch }), keepalive: false });
    me.status = r.ok ? "SUBSCRIBED" : "CHANNEL_ERROR";
    me.ready = r.ok;
  } catch {
    me.status = "CHANNEL_ERROR";
    me.ready = false;
  }
}

/** Opens the sending side (customer device in stage mode). */
export function stageOpen(key = LIVE_KEY, onError?: (why: string) => void): void {
  if (out?.key === key) return;
  if (out?.timer) clearInterval(out.timer);
  const me = { key, channel: null as string | null, ready: false, status: "connecting", q: [] as { event: string; payload: unknown }[], timer: null as ReturnType<typeof setInterval> | null };
  out = me;
  void stageChannelName().then((n) => {
    if (out !== me) return;
    if ("error" in n) {
      me.status = `no channel (${n.error})`;
      onError?.(me.status);
      return;
    }
    me.channel = n.channel;
    me.ready = true;
    me.status = "SUBSCRIBED";
    me.timer = setInterval(() => void flush(me), 300);
  });
}

/** "SUBSCRIBED" when the studio feed is being sent; "" when stage mode never opened it. */
export function stageStatus(): string {
  return out?.status ?? "";
}

/** Queues one event for the studio; frequent kinds keep only the newest in a batch. */
export function stageSend(event: StageEvent, payload: Record<string, unknown>): void {
  if (!out?.ready) return;
  if (COALESCE.has(event)) out.q = out.q.filter((x) => x.event !== event);
  if (out.q.length > 300) out.q.splice(0, 100);
  out.q.push({ event, payload });
}

/** The studio side: polls the relay for every event of one channel. Returns a stop function. */
export function stageListen(
  channel: string,
  on: (event: StageEvent, payload: Record<string, unknown>) => void,
  status: (s: string) => void,
): () => void {
  let stop = false;
  let after = -1;
  const loop = async () => {
    while (!stop) {
      try {
        const r = await fetch(`/api/stage/pull?channel=${encodeURIComponent(channel)}&after=${after}`, { cache: "no-store" });
        if (!r.ok) throw new Error(String(r.status));
        const d = (await r.json()) as { last: number; events: { event: StageEvent; payload: Record<string, unknown> }[] };
        after = d.last;
        status("SUBSCRIBED");
        for (const e of d.events) on(e.event, (e.payload ?? {}) as Record<string, unknown>);
      } catch {
        status("CHANNEL_ERROR");
      }
      await new Promise((res) => setTimeout(res, 300));
    }
  };
  void loop();
  return () => {
    stop = true;
  };
}

type Brief = { id: string; merchantName: string; outgoing?: boolean; status: string; requested: unknown; debitAmount?: unknown; receiveAmount?: unknown; paid?: { debitAmount: unknown; receiveAmount: unknown } };

/** The parts of a payment request the studio shows. */
export function stageBrief(r: Brief | null): Record<string, unknown> | null {
  if (!r) return null;
  return {
    id: r.id,
    merchantName: r.merchantName,
    outgoing: Boolean(r.outgoing),
    status: r.status,
    amount: r.paid?.debitAmount ?? r.debitAmount ?? r.requested,
    receive: r.paid?.receiveAmount ?? r.receiveAmount ?? null,
  };
}
