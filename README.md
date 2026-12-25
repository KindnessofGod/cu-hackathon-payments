<p align="center"><img src="docs/img/banner.png" alt="Pay Alone: pay by voice, approve alone" width="100%"></p>

<p align="center"><b>An AI voice payment layer for blind and visually impaired people first</b>, and for elderly people and people who cannot read.<br>Built on Interledger <b>Open Payments</b>. CU Next Gen Hackathon 2026, Track 2, and SLAY HACKS.</p>

> **Pay Alone is not a bank and holds no money.** Everything here is play money on the Interledger test wallet or a clearly labelled SIMULATED wallet. There are no real users or customers yet.

### Try it in two minutes: [payalone.tech/demo](https://payalone.tech/demo)
No sign-up, one device, play money. **Demo PIN: `2027`**. Allow the microphone to talk to the voice assistant, or just tap. Details: [`docs/JUDGE_DEMO.md`](docs/JUDGE_DEMO.md).

<p align="center"><img src="docs/img/flow.gif" alt="The demo flow: pay code, request, approval, PIN, paid" width="360"></p>

## The flow
<p align="center"><img src="docs/img/flow.png" alt="Five steps: pay code or QR, vendor request read aloud by the AI, fingerprint or PIN choice, approval, paid inside the limit" width="100%"></p>

*Screenshots of the live demo at payalone.tech/demo, 25 Dec 2026, simulated wallet, play money.*

## The problem
Blind, elderly and non-reading Nigerians often cannot use their own money alone. Banks refuse cards, and apps and ATMs do not talk, so they hand a card and PIN to a helper. Helpers sometimes steal. Evidence: [`docs/PITCH_EVIDENCE.md`](docs/PITCH_EVIDENCE.md).

## The flow in words
1. **Customer** has a **pay code** (six digits, spoken aloud) and a **QR code**. They can put it on their lock screen.
2. **Seller (vendor)** scans or types the pay code, enters an amount, and sends a **request**. The customer never types an amount.
3. **Pay Alone's AI voice** talks to the customer: it reads the request and the exact amount that will leave the account, **taken from the wallet's quote**, and answers questions ("who is this?", "how much is left?").
4. The **customer approves inside the app** with a **fingerprint** (WebAuthn passkey) or a **PIN** (the demo PIN is `2027`, play money only). The PIN is never spoken. Doing nothing refuses.
5. The payment goes through **only inside the spending limit** the customer set once on their wallet's own consent page. The **wallet**, not our server, refuses anything over it. "Stop everything" cancels the permission.

## Savings and practice investing
The customer app has a **Save and invest** section. **Saving** moves play money to a Pay Alone savings wallet with an Open Payments payment, approved the same way as any payment. **Practice investing** sends play money to a Pay Alone practice wallet and records shares at a live share price (Nigerian and US stocks). **No real shares are bought, it is not financial advice, and real investing would need a licensed broker partner.**

## How the AI is kept away from money
<p align="center"><img src="docs/img/architecture.png" alt="Architecture: the voice AI only prepares a payment; only a fingerprint or PIN approves, checked on the server; the wallet enforces the limit" width="100%"></p>

- The AI **never approves, pays or confirms** money. Voice is only the interface.
- Every amount shown or spoken comes from the **wallet's quote**, not from what anyone said.
- The voice assistant only gets the customer's own records and the quote. Its tools can *prepare* a payment and open the approval prompt. **Only the fingerprint or PIN approves**, and approval is checked on the **server**, tied to that one quote and amount, single use.
- The AI is told to say "paid" only when the wallet confirmed it.
- Money is integer minor units with asset code and scale. No floats.
- Honest limit: the voice is a language model and can misspeak, so the screen always shows the exact amount.

## Accessibility
- The whole approval screen is one large target; there is nothing to aim at.
- Every screen speaks where you are and what to press next; no silent dead ends.
- Voice in five languages: English, Nigerian Pidgin, Yoruba, Hausa, Igbo (Igbo through Spitch; ElevenLabs Agents do not support Igbo, so the live conversation falls back to English).
- Spoken read-back of requests, results and what is left. PIN keys are announced privately and the PIN is never read out.
- Public accessibility statement at `/accessibility`. **Not yet tested with VoiceOver or TalkBack, and not yet reviewed by a native speaker for the non-English wording.**

## Tech stack
| Layer | What we use |
|---|---|
| App | Next.js (React, TypeScript), hosted on **Vercel** |
| Payments | **Interledger Open Payments** (`@interledger/open-payments`), test wallet wallet.interledger-test.dev |
| Approval | **WebAuthn** passkeys (fingerprint), plus a play-money demo PIN; verified on the server |
| Live voice conversation | **ElevenLabs Agents** (real-time) with **Gemini 2.5 Flash** as the language model, run by ElevenLabs |
| Speech to text for short answers ("pay", "no") | **OpenAI**, then **Groq** Whisper, then **ElevenLabs** speech to text, then **Spitch**; browser speech recognition as a last fallback |
| Text to speech | **ElevenLabs** (English, Pidgin, Yoruba, Hausa) and **Spitch** (Igbo, and backup) |
| Data | **Postgres** (Supabase) in the hosted app; a local JSON file when `DATABASE_URL` is empty |
| Other | three.js (voice orb), Web Push, ntfy and Brevo for judge alerts |

Third-party services, libraries and prior work: [`DISCLOSURES.md`](DISCLOSURES.md).

## How Open Payments is used
1. `walletAddress.get` for both wallets (asset code and scale, auth and resource servers).
2. Seller: non-interactive grant, then `incomingPayment.create` with the requested amount and an expiry.
3. Customer: non-interactive grant, then `quote.create` against that incoming payment. Every amount shown or spoken comes from this quote.
4. Consent: either a one-time interactive `outgoing-payment` grant limited to the quote's debit amount (callback hash verified), or one interactive grant with `limits.debitAmount` and a repeating `interval`, after which payments need no redirect.
5. `outgoingPayment.create` with the quote id, only with a valid approval for that exact quote and amount.
6. The seller app polls its incoming payment (Open Payments has no push to clients).
7. "Stop everything" calls `grant.cancel`.

Code: `src/lib/op/real.ts`, `src/lib/domain.ts`, `src/lib/approval.ts`, `src/lib/passkey.ts`, `src/lib/voice/providers.ts`.

## Implemented, Simulated, Planned (summary)
| Area | Status |
|---|---|
| Seller request, customer approval, payment on the Interledger test wallet (play money) | **Implemented** |
| Spending limit set once, payments approved in the app, wallet refuses over-limit | **Implemented** (test wallet) |
| Fingerprint approval on the web (WebAuthn) | **Implemented**; paid on the owner's iPad Air 3 with Touch ID on 17 Nov |
| Judge demo at `/demo` with demo PIN 2027 | **Simulated** wallet, play money |
| Live voice assistant and spoken read-back | **Implemented**, but a language model; not yet tested with many real voices |
| Savings (play money) | **Implemented** as an Open Payments payment to a Pay Alone savings wallet (test wallet); in `/demo` it runs on the simulated wallet |
| Practice investing | **Simulated**: the payment is real test money to a practice wallet, the shares are only a record at the live price; no real shares, not advice |
| "Stop everything" | **Simulated** wallet only so far; **Planned** on the real test wallet |
| Native iPad app (`ios/`) | Written and installed; **has not opened** (iPadOS certificate check failed) |
| Lock-screen alerts (Web Push) | Built; **did not deliver on our test iPad**; demo keeps the app open instead |
| Igbo turn-by-turn conversation, USSD / feature phones, VoiceOver testing, native-speaker review | **Planned** |
| Real money, a licensed partner, any real users or customers | **None. Not built, not claimed.** |

<details><summary>Full feature-by-feature table (dated, with test notes)</summary>

| Feature | Implemented | Simulated | Planned |
|---|---|---|---|
| Seller requests, customer approves, payment made | yes, on the real test wallet (one-time consent) | also runs on the pretend wallet |  |
| Amounts taken from the quote, integers in minor units | yes |  |  |
| One-time consent on the wallet's page, with callback hash check | yes, on the real test wallet |  |  |
| Spending limit set once, then approval inside the app | yes, on the real test wallet |  |  |
| Wallet refuses a payment over the limit | yes, on the real test wallet (it answers 403 "unauthorized" without a reason; the app explains it from its own record) |  |  |
| "Stop everything" cancels the permission |  | yes | real test wallet |
| Failure states: unknown pay code, bad amount, expired request, consent refused, over limit, wallet unreachable | yes (screens and handling) | failures triggered on the pretend wallet |  |
| Approval tied to one quote and amount, single use | yes |  |  |
| Fingerprint approval on the website (WebAuthn passkey, Touch ID) | yes: once set up, every payment needs it and a tap alone is refused. **Paid for real on the owner's iPad Air 3 with Touch ID** (17 Nov). iPadOS shows its own passkey sheet first; a website cannot skip it |  |  |
| Native iPad app with instant Touch ID (`ios/`) | written: a thin native shell whose Secure Enclave key, usable only after Touch ID, signs each approval; the server verifies it. Built in the cloud and **installed on the owner's iPad with a free Apple ID, but iPadOS's "Verify App" step has not succeeded yet**, so it has not opened. A bare test app fails the same way, so the block is the certificate check, not this app's code |  |  |
| Spoken read-back of requests, results and what is left | yes: ElevenLabs (English, Pidgin, Yoruba, Hausa) and Spitch (Igbo), with the device's English voice as fallback. Non-English wording **not yet checked by a native speaker** |  |  |
| **One live voice, "Talk to Pay Alone"**: a natural conversation any time (Nigerian voice, can be interrupted). Ask what is left of the limit, what was spent, who was paid and when, the pay code, how the app works; talk through a seller's request and pay or refuse it; **send money by voice** to someone paid before ("send five hundred to Mama Chidi") | yes, built 18 Nov: one ElevenLabs agent (real-time, WebRTC; language model Gemini 2.5 Flash run by ElevenLabs). It gets only this customer's records and the wallet's quote, and is told to use nothing else and to say "paid" only when the wallet confirmed it. Its tools prepare a payment (incoming payment on the receiver's wallet with a non-interactive grant, then the wallet's quote) and open the fingerprint prompt; **only the fingerprint approves** (or a tap when no fingerprint is set up). It does not know the wallet balance (no Open Payments endpoint). A moving orb shows who is talking. English, Pidgin (spoken by the English agent), Yoruba, Hausa; **Igbo is not supported by ElevenLabs Agents**, so Igbo users get English. Sending tested in simulated mode; the live call not yet tested on the iPad at the time of writing. If it cannot start, the app falls back to the row below |  |  |
| Fallback voice answers: ask "who is this?", "how much is left?", "say again", "help"; answer "pay" or "no" (any of the five languages) | yes: Spitch (Yoruba, Igbo, Hausa) or ElevenLabs (English, Pidgin) turns the answer into text. "pay" only opens the fingerprint prompt; "no" refuses; the app answers questions from its own records and keeps listening; anything it cannot understand twice ends the conversation. Starts without a tap inside the iPad app. Tested on production with the app's own recorded sentences, not yet with a human voice on the iPad |  |  |
| Other spoken commands (hear history, read the pay code) |  |  | yes |
| Pay code as QR, six digits, spoken aloud, lock-screen picture | yes |  |  |
| Payment history on both apps, spoken summary for the customer | yes (payments through this app only) |  |  |
| Seller scans the pay code with a camera | written, **not yet tested on a device** |  |  |
| Screen-reader testing (VoiceOver on iPad) |  |  | not done yet |
| **Opening the wallet without seeing the screen**: hold the Home button and say "My wallet" (a Siri Shortcut that opens the app). On a Touch ID iPad the same press reads the fingerprint, so the locked iPad unlocks and Pay Alone opens on the waiting request | yes, tested 18 Nov on the owner's iPad Air 3 (iPadOS 26): opened from the lock screen with one press. Siri does not find the Home Screen web app by name ("Pay Alone" was misheard), hence the Shortcut with an everyday phrase |  |  |
| **Alert on the locked device** (a seller's request wakes the locked iPad; VoiceOver, or Siri on AirPods, reads "Mama Chris asks you for 2 dollars"; the customer unlocks with their fingerprint and the app opens on the request) | yes, built 18 Nov: Web Push (VAPID, `web-push` library) from the Home Screen app, iPadOS 16.4 or later. The Home Screen app has its own sign-in, so a one-time six-digit link code moves the device to it (10 minutes, one use, wrong tries limited). The alert never contains a way to pay. A device that is switched off gets nothing until it is on again; the request stays open 10 minutes. **Not working on our test iPad (iPad Air 3, iPadOS 26):** Apple's push service accepts every alert (HTTP 201), but the iPad never delivered one to the app, and after a reinstall and restart iPadOS no longer gave the app an alert address. Not yet tried on another device. The demo keeps the app open instead, where a request appears and is read out within seconds |  |  |
| Saved people announced in the customer's own recorded voice |  |  | yes |
| **The voice starts by itself when the wallet opens**: no button to find. It talks about the waiting request, or greets the customer and asks how it can help. Ends when the customer leaves the app or is quiet for 40 seconds (to save voice minutes); can be turned off in settings | yes, built 18 Nov. If the browser does not let it start without a tap, the whole screen becomes one "Tap anywhere to talk" button. Not yet tested on the iPad at the time of writing |  |  |
| **Always ready to listen, at no voice cost**: between conversations the app listens with the device's own free speech recognition (Apple's on iPad) for a greeting ("Hello", "Pay Alone", "Abeg", "Ẹ káàárọ̀", "Sannu"...), then starts the live conversation by itself; the paid live voice runs only while the customer is talking | yes, built 18 Nov. Not yet tested on the iPad at the time of writing; if the browser does not allow it, a tap starts the voice |  |  |
| **Switches language by itself**: speak Yoruba or Hausa and the agent switches (ElevenLabs language detection); Pidgin is answered in Pidgin; Igbo is not available in ElevenLabs Agents, so the agent says so and carries on in English | yes, 18 Nov; not yet tested by voice |  |  |
| **Says how to confirm, every time**: before the fingerprint prompt opens, the agent itself says "Tap the screen once, then rest your finger on the Home button" (or the native-app variant) | yes, 18 Nov (prompt rule; the earlier app-side sentence did not play while the microphone was in use) |  |  |
| **Pay code and QR, one tap or one sentence away**: a "QR" button on the wallet card, the rail, or saying "show my QR code" opens the QR large with the six digits; "Put it on your lock screen" opens a ready lock-screen picture (QR, pay code) at a private signed link, and a one-time Apple Shortcut ("Get Contents of URL" then "Set Wallpaper") sets it as the lock screen automatically | yes, 18 Nov. The picture and signed link tested in simulated mode; the Shortcut not yet tried on the iPad |  |  |
| Customer starts a payment themselves by voice | yes (see "One live voice" above) |  |  |
| **Redesign, separate iPad and phone layouts**: on iPad a dashboard (navigation rail; stacked wallet card with what is left to spend; this week's spending by day; people you pay; recent activity; safety tiles) with the voice always on the right in a lit panel; on a phone one column with a floating dock, and the voice fills the screen while talking. The payment request shows "You pay" and "they get" cards (fee and what is left after) beside the voice panel. The voice is a glass orb drawn with WebGL (three.js) that flows faster and swells with the voice, blue while listening. People are hand-drawn Open Peeps illustrations (DiceBear), not photos | yes, 18 Nov. All figures come from the customer's own records; the chart counts payments made through this app this week |  |  |
| **Igbo conversation**: turn-by-turn Igbo voice (Spitch speech-to-text in Igbo, the same agent in text-only mode, Spitch Igbo voice), because ElevenLabs Agents do not support Igbo |  |  | yes, next (about 3 to 5 s per turn; not interruptible) |
| Investment ideas and market summaries from the voice assistant |  |  | idea only: needs a licensed data source and care not to give financial advice |
| USSD / feature-phone access |  |  | yes (not started) |
| Hosted URL and deployed storage | yes (Vercel and Supabase) |  |  |

</details>

## Run it locally
Needs Node 20 or newer.

```bash
npm install
npm run dev:mock
```

Open http://localhost:3000. This runs on the **simulated** wallet: a yellow SIMULATED banner shows on every screen and no Open Payments calls are made. With no `DATABASE_URL`, data is kept in a local file. Voice needs your own keys in `.env` (copy `.env.example`; keys such as `ELEVENLABS_API_KEY`, `SPITCH_API_KEY`, `OPENAI_API_KEY`, `GROQ_API_KEY`); without them the demo works by touch with the browser's voice.

```bash
npm test      # unit tests: money, intervals, approval, callback hash
npm run e2e   # whole simulated journey, with the app running
```

### With the real test wallet
1. Create an account at https://wallet.interledger-test.dev, add play money and two wallet addresses (seller, customer).
2. In Settings > Developer Keys, generate a key for each. Keep the `private.key` files out of git.
3. Copy `.env.example` to `.env`, set `MOCK_OP=0`, fill in the addresses, key ids, keys and `APP_SECRET`.
4. `npm run dev`.

The hosted demo cannot finish the real wallet's consent step for a judge (it needs the account that owns the customer address); the video shows it and `BUILD_LOG.md` records each real run.

## Limitations
- Pay Alone is **not a bank**. Nothing here is real money, and there are no real users or customers.
- The demo PIN (2027) is public on purpose and works only for play-money demo customers.
- The native iPad app has not opened on the owner's iPad: iPadOS's online "Verify App" check for the free developer certificate fails on the owner's mobile connection (also with a VPN, after a network reset, and for a bare test app). It will be retried on Wi-Fi. The website version does everything the app does except the plain Touch ID prompt and the no-tap start.
- The live voice is a language model: it can misspeak. Mitigations: it only receives the quote's amounts, the screen always shows the exact amount, and only the fingerprint approves. Conversation audio goes to ElevenLabs.
- Fallback voice answers are matched against short word lists per language (written by Claude, not checked by a native speaker). Only answers of nine words or fewer count; "pay" opens the fingerprint prompt and never pays by itself.
- When the wallet refuses a payment over the limit it does not say why (HTTP 403 "unauthorized"). The app's "over your limit" explanation comes from its own record.
- History shows only payments made through this app.
- The consent page belongs to the wallet provider. We cannot restyle it, and its screen-reader accessibility is untested.
- Approval needs the device unlocked. Nothing can approve money from a locked screen.
- The fingerprint is any finger enrolled on the device. If someone else's finger is enrolled on the same iPad, they can approve too.
- Once the fingerprint is on it cannot be turned off from the app, so someone holding the unlocked device cannot remove it. "Forget this device" starts over without the spending limit, which brings back the wallet's own consent page for every payment.
- "Left of your limit" is our own record plus what the wallet reports after a payment. It is not an account balance; Open Payments has no balance endpoint.
- Our server holds the spending permission (encrypted at rest). The limit caps what a breach or a trick could cost.
- The app has no login. A device is recognised by a cookie set at setup.
- People without a smartphone or tablet are not covered.
- We assume the public Interledger test wallet is the approved environment; the organizers have not yet confirmed it to us.

## Documents
`docs/JUDGE_DEMO.md`, `docs/DEMO_SCRIPT.md`, `docs/BUILD_PROMPT.md`, `docs/hackathon-participant-guide.md`, `docs/open-payments-technical-findings.md`, `docs/solution-direction-no-helper-wallet.md`, `docs/VOICE_PLAN.md`, `docs/OPEN_ITEMS.md`, `docs/PITCH_EVIDENCE.md`, `DISCLOSURES.md`, `BUILD_LOG.md`, `CLAUDE.md`.

## AI assistance
This project was built with AI assistance. Claude (Anthropic) helped with the research and wrote much of the code (Claude Code), under the team's direction; the team reviewed, ran and tested it. Details, prior work and all third-party services: [`DISCLOSURES.md`](DISCLOSURES.md).
