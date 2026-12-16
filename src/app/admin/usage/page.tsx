// Owner-only usage page: which IPs are using the voice/AI endpoints, and when. Open /admin/usage?key=<ADMIN_USAGE_KEY>.
import { timingSafeEqual } from "crypto";
import { recentUsage, type UsageEntry } from "@/lib/usage";

export const dynamic = "force-dynamic";
export const metadata = { title: "Usage", robots: { index: false, follow: false } };

function allowed(key: string | undefined): boolean {
  const want = process.env.ADMIN_USAGE_KEY;
  if (!want || !key) return false;
  const a = Buffer.from(key);
  const b = Buffer.from(want);
  return a.length === b.length && timingSafeEqual(a, b);
}

export default async function UsagePage({ searchParams }: { searchParams: Promise<{ key?: string }> }) {
  const { key } = await searchParams;
  if (!allowed(key)) return <main style={{ padding: 24 }}><p>Not found.</p></main>;
  const rows = await recentUsage(500);
  const today = new Date().toISOString().slice(0, 10);
  const byIp = new Map<string, Record<string, number>>();
  for (const r of rows) {
    const m = byIp.get(r.ip) ?? {};
    m[r.kind] = (m[r.kind] ?? 0) + 1;
    byIp.set(r.ip, m);
  }
  const kinds = ["agent", "speak", "listen", "demo_start", "judge_instant"] as const;
  const todayCount = (k: UsageEntry["kind"]) => rows.filter((r) => r.kind === k && r.at.startsWith(today)).length;
  const th = { textAlign: "left", padding: "4px 10px", borderBottom: "1px solid #ccc" } as const;
  const td = { padding: "4px 10px", borderBottom: "1px solid #eee", fontVariantNumeric: "tabular-nums" } as const;
  return (
    <main style={{ padding: 24, maxWidth: 960, margin: "0 auto", fontFamily: "system-ui" }}>
      <h1>Pay Alone usage</h1>
      <p>Last {rows.length} calls. Today (UTC): {kinds.map((k) => `${k} ${todayCount(k)}`).join(" · ")}</p>
      <h2>By IP</h2>
      <table style={{ borderCollapse: "collapse" }}>
        <thead><tr><th style={th}>IP</th>{kinds.map((k) => <th key={k} style={th}>{k}</th>)}</tr></thead>
        <tbody>
          {[...byIp.entries()].sort((a, b) => Object.values(b[1]).reduce((x, y) => x + y, 0) - Object.values(a[1]).reduce((x, y) => x + y, 0)).map(([ip, m]) => (
            <tr key={ip}><td style={td}>{ip}</td>{kinds.map((k) => <td key={k} style={td}>{m[k] ?? 0}</td>)}</tr>
          ))}
        </tbody>
      </table>
      <h2>Latest calls</h2>
      <table style={{ borderCollapse: "collapse" }}>
        <thead><tr><th style={th}>Time (Lagos)</th><th style={th}>IP</th><th style={th}>Endpoint</th></tr></thead>
        <tbody>
          {rows.slice(0, 150).map((r) => (
            <tr key={r.id}><td style={td}>{new Date(r.at).toLocaleString("en-GB", { timeZone: "Africa/Lagos" })}</td><td style={td}>{r.ip}</td><td style={td}>{r.kind}</td></tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
