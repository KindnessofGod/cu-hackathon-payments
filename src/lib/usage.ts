// Usage log + per-IP hourly limits for the endpoints that spend voice/AI credit.
// Every call is recorded (IP, endpoint, time) so the owner can see who is using the API on /admin/usage.
import { DomainError } from "./domain";
import { randomToken } from "./secret";
import { getStore } from "./store";

const COLLECTION = "usage_log";

export type UsageKind = "agent" | "speak" | "listen" | "demo_start" | "judge_instant";

export interface UsageEntry {
  id: string;
  ip: string;
  kind: UsageKind;
  at: string;
  note?: string;
}

/** Default hourly caps per IP. Override with USAGE_PER_IP_HOUR_<KIND> (e.g. USAGE_PER_IP_HOUR_AGENT=3). */
const DEFAULT_HOURLY: Record<UsageKind, number> = { agent: 4, speak: 120, listen: 60, demo_start: 10, judge_instant: 10 };

export function hourlyCap(kind: UsageKind): number {
  const v = Number(process.env[`USAGE_PER_IP_HOUR_${kind.toUpperCase()}`]);
  return Number.isFinite(v) && v >= 0 ? v : DEFAULT_HOURLY[kind];
}

export function ipOf(req: Request): string {
  return (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}

/** Records the call, and refuses it when this IP has used up its hour. Throws a DomainError (429-style message). */
export async function recordUsage(req: Request, kind: UsageKind, note?: string): Promise<void> {
  const ip = ipOf(req);
  const store = getStore();
  const hourAgo = Date.now() - 3600_000;
  const mine = (await store.listBy<UsageEntry>(COLLECTION, "ip", ip)).filter((e) => e.kind === kind && Date.parse(e.at) > hourAgo);
  if (mine.length >= hourlyCap(kind)) {
    throw new DomainError("not_allowed", "This connection has used its allowance for the hour. Please try again a little later.");
  }
  const entry: UsageEntry = { id: randomToken(8), ip, kind, at: new Date().toISOString(), note };
  await store.put(COLLECTION, entry.id, entry);
}

export async function recentUsage(limit = 300): Promise<UsageEntry[]> {
  return (await getStore().list<UsageEntry>(COLLECTION)).sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit);
}
