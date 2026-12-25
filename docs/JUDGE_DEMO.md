# Judge demo: how it works and how to run it

## What a judge sees
`/demo` shows a **simulated** customer and a **simulated** seller side by side on one device (tabs on a phone). The customer already has a ₦50,000 weekly limit. No setup, no second device. It runs on the simulated wallet with play money: no real wallet, no real money. The AI never approves or pays; the customer approves each payment with a **PIN (demo PIN `2027`, play money only, never spoken)** or a fingerprint where the device supports it.

Listening for a short "pay" or "no": OpenAI, then Groq Whisper, then ElevenLabs, then Spitch, and the browser's own speech recognition as a last fallback. Live conversation: ElevenLabs Agents with Gemini 2.5 Flash. The AI never approves money.

## Voice: open to everyone (23 Dec)
Every visitor to `/demo` gets live voice automatically: no request, sign-up, email or key. The page asks `/api/judge/instant` once, which sets a 24-hour, capped pass in an `httpOnly` cookie. Everything is play money. If a cap is reached, the demo keeps working by touch with the browser's own voice. The older "request judge access" form and "own ElevenLabs key" screens were removed from the page (their API routes still exist, unused by the UI). Set `JUDGE_INSTANT=0` to switch the open pass off in an emergency.

## Caps (all changeable with environment variables, defaults shown)
- Pass window: 24 hours (`JUDGE_HOURS`).
- Live conversations: 3 per pass (`JUDGE_AGENT_SESSIONS`), each at most 10 minutes, so at most 30 minutes per pass.
- Spoken sentences 150, spoken answers 80 per pass.
- Across all visitors per day: 80 live conversations (`JUDGE_GLOBAL_AGENT_PER_DAY`) and 400 passes (`JUDGE_INSTANT_PER_DAY`).
- Per connection per hour: 10 passes (`USAGE_PER_IP_HOUR_JUDGE_INSTANT`), 4 live conversations, 120 spoken sentences, 60 listens. Usage is visible on `/admin/usage`.

## One-time setup (Vercel)
1. Open vercel.com, then the **payalone** project, then **Settings**, then **Environment Variables**.
2. Add `NTFY_TOPIC` with a long random word string (for example `payalone-judges-k4r9x2m7q1`). Production. Save.
3. Install the free **ntfy** app on your phone. Tap **+**, type the same topic, tap **Subscribe**. Allow notifications.
4. (Optional email) add `BREVO_API_KEY`, `ALERT_EMAIL_TO` (your email) and `ALERT_EMAIL_FROM` (an address you already send from in Brevo).
5. Go to **Deployments**, tap the three dots on the latest one, tap **Redeploy**. (This project does not deploy from GitHub by itself.)

## When a judge asks
Your phone shows "Pay Alone: judge access request" with their name and competition. Tap it, check the name, tap **Approve** or **Deny**. Their page unlocks voice within seconds. You can also open `/judge/approve` and enter your merchant key to see all requests, approve, or deny, and how much each used. To cut someone off, tap **Deny** on them.

The ntfy message carries only the name and competition (ntfy.sh is a public service). The email, if set up, carries their email too.

## Not changed
Real-wallet customers (your own devices, anyone who sets up with a real Interledger test wallet address) keep working as before, with the owner's voice. Set `VOICE_GATE_ALL=1` to put them behind the same lock.
