import { fail, ok, requireCustomer, voiceJar } from "@/lib/http";
import { voiceGrant } from "@/lib/voice/entitlement";
import { recordUsage } from "@/lib/usage";
import { intentOf } from "@/lib/voice/intent";
import { transcribe } from "@/lib/voice/providers";
import { isLang } from "@/lib/voice/sentences";

const MAX_BYTES = 1_000_000; // about 30 seconds of 16 kHz mono; an answer is a word or two

/**
 * Hears the customer's spoken answer to a payment request (a short WAV recording) and says whether it
 * was "pay", "refuse" or "unclear". It changes nothing: the page decides what to do, and "pay" only
 * opens the fingerprint prompt. The recording is not stored.
 */
export async function POST(req: Request) {
  try {
    const customer = await requireCustomer();
    const grant = await voiceGrant(customer, await voiceJar(), "listen");
    if ("denied" in grant) return ok({ intent: "unclear", heard: "", unavailable: true, locked: true });
    if (grant.who !== "owner") await recordUsage(req, "listen");
    const q = new URL(req.url).searchParams;
    const lang = isLang(q.get("lang")) ? (q.get("lang") as Parameters<typeof intentOf>[1]) : "en";
    const wav = new Uint8Array(await req.arrayBuffer());
    if (wav.byteLength < 44 || wav.byteLength > MAX_BYTES) return ok({ intent: "unclear", heard: "" });
    try {
      const opts = grant.who === "byok" ? { elevenKey: grant.elevenKey } : {};
      let { text, provider } = await transcribe(wav, lang, opts);
      let intent = intentOf(text, lang);
      // Short answers only (pay / no); logged so a missed answer can be traced by time. Never PINs: those are typed.
      console.log("listen:", JSON.stringify({ provider, intent, heard: text.slice(0, 80) }));
      if (intent === "unclear" && !opts.elevenKey) {
        // A second service hears the same recording before the customer is asked to repeat (25 Dec: "pay" came back as "Pipi").
        const second = await transcribe(wav, lang, { skip: [provider] }).catch(() => null);
        const again = second ? intentOf(second.text, lang) : "unclear";
        if (second) console.log("listen (second):", JSON.stringify({ provider: second.provider, intent: again, heard: second.text.slice(0, 80) }));
        if (second && again !== "unclear") {
          text = second.text;
          provider = second.provider;
          intent = again;
        }
      }
      return ok({ intent, heard: text.slice(0, 200), provider });
    } catch (e) {
      console.error("listening failed:", e instanceof Error ? e.message : "unknown");
      return ok({ intent: "unclear", heard: "", unavailable: true });
    }
  } catch (e) {
    return fail(e);
  }
}
