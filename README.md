# PromptShield

> AI Privacy Firewall for your browser. Stops sensitive data from leaking to ChatGPT, Claude, Gemini, and other AI tools — **100% locally**, before it ever leaves your machine.

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](https://www.gnu.org/licenses/agpl-3.0)
[![Status](https://img.shields.io/badge/status-alpha-orange)]()
[![Detectors](https://img.shields.io/badge/detectors-57-blue)]()
[![Tests](https://img.shields.io/badge/tests-229_passing-brightgreen)]()
[![Countries](https://img.shields.io/badge/national_IDs-21_countries-purple)]()

## Why

People paste API keys, customer names, internal docs, and credentials into AI chats every day — without knowing what the model actually sees, stores, or trains on. Enterprise solutions exist, but they're heavy. Consumer tooling is almost non-existent.

**PromptShield** sits between you and the AI:

- Detects secrets, PII, credentials, and crypto material **before** you hit send.
- Redacts, warns, or blocks — your choice.
- Runs entirely in your browser. **No network calls. No telemetry. No accounts.**
- Open source under AGPL-3.0 so it can't be quietly closed off.

## Supported AI sites

| Site | URL | Status |
|---|---|---|
| ChatGPT | `chatgpt.com`, `chat.openai.com` | ✅ |
| Claude | `claude.ai` | ✅ |
| Gemini | `gemini.google.com` | ✅ |
| Perplexity | `(www.)perplexity.ai` | ✅ |
| Microsoft Copilot | `copilot.microsoft.com` | ✅ |
| DeepSeek | `chat.deepseek.com` | ✅ |

## What it detects — 57 detectors

### Secrets (30)

**AI providers** OpenAI · Anthropic · Google · Replicate
**Source-control / dev** GitHub · GitLab · Atlassian · Linear · Notion · Sourcegraph · Postman
**Cloud infra / DevOps** AWS · DigitalOcean · HashiCorp Vault · Datadog · Sentry DSN · npm · PyPI
**Comms / commerce** Slack · Telegram bot · Discord webhook · SendGrid · Mailgun · Mailchimp · Twilio · Stripe · Shopify · Square
**Generic** JWT

### Crypto material (3)
PEM Private Key (RSA/EC/DSA/PGP/etc.) · SSH Private Key (PuTTY PPK + headerless OpenSSH) · Ethereum Private Key

### PII — universal (4)
Email · Phone (TR/US/intl) · Credit Card (Luhn + brand) · IBAN (mod-97)

### PII — national IDs across 21 countries
🇹🇷 TC Kimlik · 🇺🇸 SSN · 🇧🇷 CPF · 🇫🇷 NIR · 🇬🇧 NINO · 🇪🇸 DNI/NIE · 🇮🇹 Codice Fiscale · 🇩🇪 Steuer-ID · 🇮🇳 Aadhaar · 🇨🇦 SIN · 🇦🇺 TFN · 🇨🇳 Resident ID · 🇯🇵 My Number · 🇰🇷 RRN · 🇲🇽 CURP · 🇳🇱 BSN · 🇵🇱 PESEL · 🇸🇪 Personnummer · 🇿🇦 National ID · 🇸🇬 NRIC/FIN · 🇭🇰 HKID

Every national ID detector uses the **real algorithm** (Luhn / mod-11 / mod-97 / Verhoeff / per-country lookup tables) so false positives stay near zero.

### Locale-aware defaults

`navigator.language` + a 48-entry timezone fallback map auto-enables the national-ID detector for your country only. A user in Berlin doesn't get TC Kimlik findings; a user in Istanbul doesn't get BSN findings. Other countries are opt-in via the options page.

### Custom patterns

Add your own regex via the options page — labels, severity, category. Patterns run in your browser only.

## Intervention modes

Configured during onboarding, changeable anytime from the popup or settings:

- **Warn** — show a confirmation with three choices: cancel, redact & send, send as-is.
- **Auto-redact** — silently replace sensitive items with `[REDACTED:TYPE]` placeholders, then send. Toast confirms what changed.
- **Block** — refuse to send until you remove the offending values yourself. No bypass.

## Repo structure

```
promptshield/
├── apps/
│   └── extension/                 # WXT browser extension (MV3, Chrome+Firefox+Edge)
│       └── src/
│           ├── content/           # Site adapters, bootstrap, widget, highlight overlay
│           ├── entrypoints/       # background, popup, options, onboarding, content scripts
│           └── shared/settings.ts # Single source of truth for settings
├── packages/
│   └── detectors/                 # Pure-TS detection engine (zero runtime deps)
│       └── src/
│           ├── secrets/           # 30 secret detectors
│           ├── pii/               # 4 universal + 21 national-ID detectors
│           ├── crypto/            # 3 crypto-material detectors
│           ├── utils/             # Luhn, IBAN, Verhoeff, per-country checksums
│           ├── registry.ts        # Order matters: high-precision first
│           ├── scan.ts            # scanText + redactText
│           └── types.ts
├── docs/
│   ├── PROGRESS.md                # Week-by-week development history
│   └── ROADMAP.md                 # What's next
├── biome.json
├── pnpm-workspace.yaml
└── tsconfig.base.json
```

## Development

```bash
pnpm install            # install everything
pnpm dev                # run extension in Chrome dev mode
pnpm dev:firefox        # run extension in Firefox dev mode
pnpm test               # run detector tests
pnpm typecheck          # type-check all packages
pnpm build              # production build
```

Requirements: Node.js ≥ 20, pnpm ≥ 9.

After build, load the unpacked extension from `apps/extension/output/chrome-mv3` in Chrome (`chrome://extensions` → Developer mode → Load unpacked).

## Privacy promise

PromptShield does not — and cannot — exfiltrate your data:

- No outbound network requests in the extension code.
- No analytics SDKs.
- No remote configuration.
- All settings stored in `chrome.storage.local` (never synced to any server).

This is enforced by code review.

## Contributing

See [`CONTRIBUTING.md`](./CONTRIBUTING.md). New detectors, locale-specific PII patterns, and additional AI site integrations are especially welcome.

## License

[AGPL-3.0-or-later](./LICENSE). If you fork PromptShield or build a service on top of it, your modifications must be open-sourced under the same terms — including network-deployed versions.

For commercial licensing (closed-source forks, embedded use), open an issue.
