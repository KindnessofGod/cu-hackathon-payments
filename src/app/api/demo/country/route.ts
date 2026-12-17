// Tells the demo page which country the visitor is in (from the host's edge headers), so it can pick a currency.
// Only the two-letter country code leaves; the IP address is never read, stored or returned.
export const dynamic = "force-dynamic";
export function GET(req: Request) {
  const country = req.headers.get("x-vercel-ip-country") ?? req.headers.get("cf-ipcountry") ?? "";
  return Response.json({ country: /^[A-Za-z]{2}$/.test(country) ? country.toUpperCase() : "" }, { headers: { "cache-control": "no-store" } });
}
