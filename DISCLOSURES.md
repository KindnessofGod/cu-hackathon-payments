# Disclosures

## AI assistance
Claude (Anthropic) was used throughout: research and planning (claude.ai), and code generation (Claude Code). All AI-written code was reviewed and run by the team. Prompts and context documents are in `docs/`.

## Prior work
No application code existed before the Sunday 15 Nov 2026 onboarding call. Before it, the team did research only (documents in `docs/`).

## Dependencies and licences
Runtime:
- `@interledger/open-payments` 7.4.0 (Apache-2.0): the official Open Payments SDK.
- `next` 16.4.6, `react` 19.3.0, `react-dom` 19.3.0 (MIT): web framework.
- `qrcode` 1.5.4 (MIT): draws the pay code QR.
- `jsqr` 1.4.0 (Apache-2.0): reads the pay code QR from the seller's camera.
- `pg` 8.23.1 (MIT): Postgres driver for the deployed store.
- `spitch` 1.49.0 (Apache-2.0): Spitch's official SDK, used for the Igbo voice.
- `@simplewebauthn/server` 14.1.0 and `@simplewebauthn/browser` 14.0.0 (MIT): fingerprint (passkey) setup and checks.
- `@elevenlabs/react` 1.23.0 (MIT): the live voice conversation.
- `three` 0.170.0 (MIT): draws the voice orb (our own shader).
- `web-push` 3.6.7 (MPL-2.0): lock-screen alerts.
- `@dicebear/core` and `@dicebear/open-peeps` 9.4.2 (MIT code; Open Peeps artwork by Pablo Stanley, CC0): illustrations of people.
- Font Outfit (SIL Open Font License), loaded with `next/font/google`.

Branding: the name "Pay Alone", the logo (`public/icon-512.png`, `public/icon-192.png`, `public/apple-touch-icon.png`) and the colours are the team's own, made during the build window.

Development only:
- `typescript` (Apache-2.0), `vitest` (MIT), `eslint` and `eslint-config-next` (MIT), type packages (MIT).

The project was started from the `create-next-app` template (MIT) on 16 Nov 2026.

Native iPad shell (`ios/`): Apple's own frameworks only (UIKit, WebKit, Security, LocalAuthentication). Built with XcodeGen (MIT) on GitHub Actions; installed with Sideloadly (third-party, free) on the owner's PC.

## Development tooling (not part of the app)
`.claude/skills/` holds Matt Pocock's agent skills (https://github.com/mattpocock/skills, v1.3.2, commit 5863806, MIT licence, copied 16 Nov 2026). They are instructions for the AI coding assistant (planning, TDD, review). They are third-party prior work, are not shipped in the app and contain no application code.

## Companion work in the build window
A voice feasibility test (English, Pidgin, Yoruba, Igbo, Hausa) was built during the competition build window, starting Sun 15 Nov 2026 after the onboarding call (its log's first timed entry is 14:16 WAT), in the separate repo https://github.com/KindnessofGod/ai-voice-demo (uploaded to GitHub on 16 Nov). It was also made with Claude's help. Its findings shape `docs/VOICE_PLAN.md`.

## External services
Interledger test wallet (wallet.interledger-test.dev, play money). Voice providers: ElevenLabs (text to speech, speech to text, and since 18 Nov the ElevenLabs Agents live conversation, whose language model is Gemini 2.5 Flash run by ElevenLabs) and Spitch (Igbo text to speech, Yoruba/Igbo/Hausa speech to text). In a live conversation the customer's voice is streamed to ElevenLabs, and the text of the conversation (and of the app's tool calls) is saved in the app's own database so the owner can check what was said. Only sentences built by our server from the payment record are sent to them; no personal data beyond the seller's public wallet name and the amounts. Lock-screen alerts (since 18 Nov) go through the device maker's push service (Apple for iPad, Google or Mozilla for other browsers); each alert carries the seller's name and the requested amount, encrypted end to end with the Web Push standard. Library: `web-push`. Standby listening (18 Nov): between conversations the browser's own speech recognition listens for a greeting; on iPad this is Apple's speech recognition (Apple may process it on their servers); nothing is sent to our server or to ElevenLabs until the greeting is heard. Design (18 Nov): illustrations of people are Open Peeps by Pablo Stanley (CC0), drawn with DiceBear (`@dicebear/open-peeps`, MIT); the voice orb is our own WebGL shader on three.js (MIT); font Outfit (Google Fonts, OFL).

Update, 25 Dec 2026 (SLAY HACKS submission): short spoken answers ("pay", "no") are turned into text by OpenAI first, then Groq Whisper, then ElevenLabs, then Spitch; only that short recording is sent and we do not store it. The demo PIN is `2027`, works only for play-money demo customers, and is never spoken. The app is hosted on Vercel with Postgres on Supabase. Practice investing holds no real shares. Pay Alone is not a bank, uses play money only, and has no real users or customers.
