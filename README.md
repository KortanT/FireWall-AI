# PromptShield

> AI Privacy Firewall for your browser. Stops sensitive data from leaking to ChatGPT, Claude, Gemini, and other AI tools — **100% locally**, before it ever leaves your machine.

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](https://www.gnu.org/licenses/agpl-3.0)
[![Status](https://img.shields.io/badge/status-alpha-orange)]()

## Why

People paste API keys, customer names, internal docs, and credentials into AI chats every day — without knowing what the model actually sees, stores, or trains on. Enterprise solutions exist, but they're heavy. Consumer tooling is almost non-existent.

**PromptShield** sits between you and the AI:

- Detects secrets, PII, credentials, and crypto material **before** you hit send.
- Redacts, warns, or blocks — your choice.
- Runs entirely in your browser. **No network calls. No telemetry. No accounts.**
- Open source under AGPL-3.0 so it can't be quietly closed off.

## Supported AI tools (MVP)

- ChatGPT (`chatgpt.com`)
- Claude (`claude.ai`)
- Gemini (`gemini.google.com`)
- Perplexity (`perplexity.ai`)
- Microsoft Copilot (`copilot.microsoft.com`)
- DeepSeek (`chat.deepseek.com`)

## What it detects

| Category | Examples |
|---|---|
| Secrets | OpenAI/Anthropic keys, GitHub tokens, AWS access keys, Stripe keys, JWTs |
| PII | Emails, phone numbers, credit cards (Luhn-checked), IBAN, SSN, TC kimlik no |
| Crypto | Private keys (PEM), BIP39 seed phrases |
| Custom | Your own regex patterns |

## Intervention modes

Configured during onboarding, changeable anytime:

- **Warn** — highlight findings, confirm before sending.
- **Auto-redact** — replace with `[REDACTED:TYPE]` placeholders, show a diff preview.
- **Block** — refuse to send until findings are resolved.

## Repo structure

```
promptshield/
├── apps/
│   └── extension/        # WXT browser extension (MV3, Chrome+Firefox+Edge)
├── packages/
│   ├── detectors/        # Pure-TS detection engine (reusable, zero deps)
│   └── ui/               # Shared React components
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

## Privacy promise

PromptShield does not — and cannot — exfiltrate your data:

- No outbound network requests in the extension code.
- No analytics SDKs.
- No remote configuration.
- All settings stored in `chrome.storage.local` (never synced to any server).

This is enforced by code review and CI checks. See [`SECURITY.md`](./SECURITY.md) once added.

## Contributing

See [`CONTRIBUTING.md`](./CONTRIBUTING.md). New detectors, locale-specific PII patterns, and additional AI site integrations are especially welcome.

## License

[AGPL-3.0-or-later](./LICENSE). If you fork PromptShield or build a service on top of it, your modifications must be open-sourced under the same terms — including network-deployed versions.

For commercial licensing (closed-source forks, embedded use), open an issue.
