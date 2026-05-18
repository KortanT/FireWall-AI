# PromptShield · Roadmap

What's next, ordered roughly by priority. Items higher up are more concrete; lower items are exploratory.

---

## Next milestone — Week 6 · Ship v0.1.0

Status: not started. Goal: get the extension into Chrome Web Store and Firefox Add-ons.

### Assets to create

- [ ] Logo at 16 × 16, 32 × 32, 48 × 48, 128 × 128 px (PNG). The current shield SVG is a good base; flatten + add depth.
- [ ] Marquee / promo tile assets (Chrome Web Store also wants 440 × 280 and 920 × 680 tiles)
- [ ] 3–5 screenshots (1280 × 800) showing: badge in clean state, badge with findings + panel open, warn modal with diff, options page, onboarding wizard
- [ ] Demo GIF (≤ 5 MB) — typing a fake key + watching the badge react + send modal + redact
- [ ] Privacy policy URL (host on a GitHub Pages site or similar)
- [ ] One-line tagline ("AI Privacy Firewall · everything local") + 80-char short description + 4 000-char full description

### Listing copy outline

1. Headline: what it does in one breath
2. Three bullets: 100% local · 57 detectors · 6 sites
3. "How it works" with one screenshot
4. Privacy promise (verbatim from README)
5. Open-source / AGPL note

### Release engineering

- [ ] Tag `v0.1.0`
- [ ] `pnpm zip` (WXT supports this) for both Chrome and Firefox builds
- [ ] Submit to Chrome Web Store ($5 developer fee one-time)
- [ ] Submit to Firefox Add-ons (free, manual review)
- [ ] Optional: Edge Add-ons (free, accepts Chrome MV3 builds)

### Pre-submission checklist

- [ ] CHANGELOG.md from commit log
- [ ] SECURITY.md (how to report vulnerabilities)
- [ ] Final pass on detector noise (run extension on real sites, check false-positive rate)
- [ ] Manifest review (only requested permissions actually used)
- [ ] Lint everything with Biome
- [ ] Run `pnpm test` and `pnpm typecheck` one more time
- [ ] Verify cold-load time on a real ChatGPT page (target < 200 ms)

---

## V0.2 — Quality of life

Things users will ask for shortly after v0.1 ships.

### Per-site disable

Right now the global toggle is all-or-nothing. Users will want to disable PromptShield on specific sites (e.g. their own internal tool that happens to be on chatgpt.com).

- Settings: `siteEnabled: Record<string, boolean>` with adapter names as keys.
- Content script checks at boot; if disabled, returns without mounting widget.
- Options UI: convert the read-only Sites section into a toggle list.

### Save & restore allowlist via export

Power users will accumulate dozens of allowlisted values + custom patterns. Add JSON export/import in the About section so they can move their setup between machines.

- "Export settings as JSON" → download `.json` blob.
- "Import settings" → file picker → validate against Settings schema → merge or replace.

### Bundle deduplication

Each of the 6 content scripts bundles React + the detector library separately (200 KB × 6 ≈ 1.2 MB of duplication). Move the shared chunk to a `web_accessible_resource` and have each content script lazy-import it.

This is the single biggest bundle-size win available. Should cut the total extension size to ~400 KB.

### Highlight overlay tweaks

- Multi-line range highlighting could be smoother (right now each line gets its own div; could merge into a single SVG path).
- Add a hover tooltip on each underline that names the finding type.
- Make underline opacity respect the host site's prefers-reduced-motion.

### Better paste warning

When the user pastes something that immediately gets flagged, show a brief inline tooltip near the cursor: "PromptShield blocked a paste preview." Currently the badge changes silently — easy to miss.

---

## V0.3 — More coverage

### More national IDs

Already-considered candidates (none added yet, mostly because the global appeal is regional):

- Norway / Denmark / Finland (Nordic personal numbers — Luhn or weighted mod-11)
- Russia INN (10 or 12 digits, weighted mod-11)
- Israeli Teudat Zehut (Luhn variant)
- Argentinian DNI / CUIT (CUIT has a checksum)
- Chilean RUT
- Greek AMKA (11 digits)

### More cloud secrets

- Cloudflare API tokens (40 chars, but no unique prefix → needs context guard like Datadog)
- Vercel deployment tokens (`vrcl_`? need to verify)
- New Relic license key
- PagerDuty
- Algolia (admin keys, needs context)
- Heroku API key (UUID v4 — too generic without context, requires `HEROKU_API_KEY=` style)
- Auth0 management tokens

### Crypto wallets

- Bitcoin WIF private key (51-52 base58)
- Solana private key (88 base58)
- BIP39 mnemonic phrases (12 or 24 words from the 2048-word list — would need to bundle the wordlist, ~12 KB gzip)

### More AI sites

- pi.ai
- you.com
- character.ai
- HuggingChat (`huggingface.co/chat`)
- Mistral chat (`chat.mistral.ai`)
- Inflection / Cohere coral chat
- Local ones: LM Studio web UI, OpenWebUI

Each is one adapter file + one entrypoint, so additions are cheap. Defer until v0.2 ships.

---

## V0.5 — Premium tier (optional)

Open-source core stays free under AGPL. Premium adds features that justify a SaaS price point.

Potential premium features:

- **Cloud-synced settings** — opt-in account, allowlist + custom patterns + mode sync across devices via end-to-end encrypted blobs
- **Team workspaces** — share custom patterns across a team; org-wide policy enforcement
- **Audit log** — local-first ledger of every finding + action taken; export to CSV/JSON
- **Pattern marketplace** — community-shared, curated custom patterns (anti-corporate-leak templates, regulated industries, etc.)
- **Browser sync** — Firefox / Chrome / Edge with shared settings
- **Mobile companion** — extension on mobile browsers (Firefox mobile + Kiwi support MV3)

Pricing speculation: $4–6 / month for solo, $8–12 / seat for teams. Dual-license: AGPL community + commercial for non-AGPL embedding.

---

## V1.0 — Beyond browser extension

The detector library is already a pure-TS package with zero runtime deps. That makes lots of channels available:

### CLI

```bash
npx promptshield scan ./logs/*.log
npx promptshield redact - < transcript.txt > clean.txt
```

Used for log redaction in CI / pre-commit hooks. Could ship as a separate `@promptshield/cli` package on npm.

### VS Code extension

Real-time scanning of every file edit. Show squiggles under findings. Quick-fix to redact.

The detection engine ports directly; only the surface (LanguageClient or InlineDecorations API) differs.

### LSP server

Same engine, exposed as an LSP server. Works in Vim, Neovim, Emacs, JetBrains, etc.

### MCP server

Expose the detector engine as a Model Context Protocol server so AI agents (Claude Desktop, custom agents, etc.) can call `scan_text` as a tool. Would let agentic workflows self-redact before sending to other tools.

### Native desktop app

Standalone desktop app that monitors clipboard + screen text via OCR. Catches leaks outside the browser (Slack desktop, native chat apps, screenshot uploads).

---

## Technical debt to chase

In priority order:

1. **Bundle dedup** — see V0.2 above. Single biggest win.
2. **No persistence for session allowlist** — gets lost on tab close. Move to `chrome.storage.session` (still local but survives reload).
3. **Detectors load all at boot** — could lazy-load on first scan. Cold-start time minor concern.
4. **WXT version pin** — currently 0.20.26. Should upgrade to whatever's stable when we ship. Audit changelog for breaking changes.
5. **Privacy CI check missing** — README claims "no network calls in the extension code". Should add a CI step that greps the built bundle for `fetch(`, `XMLHttpRequest`, `WebSocket`, `RTCPeerConnection`. Anything found fails the build.
6. **No e2e tests** — unit tests cover detectors. There's no test that the content script actually catches a paste on ChatGPT. Playwright or Puppeteer could automate this against a static HTML fixture.
7. **Onboarding wizard re-runs reset progress** — if user reopens onboarding partway and closes the tab, no state is saved. Minor.

---

## Decisions deferred

| Question | Status | Defer until |
|---|---|---|
| Per-site enable toggle | Designed, not built | V0.2 |
| Bundle deduplication via web_accessible_resources | Designed, not built | V0.2 |
| Account / cloud sync | Not designed | Premium tier |
| ML model for context-aware classification | Considered, rejected for V1 | Maybe V1.5 if community asks |
| Multi-language UI | Not started | V0.3 — see Crowdin pattern |
| Discord bot tokens detection | Considered, rejected | Too risky for false positives (looks like JWTs) |
| BIP39 seed phrase detection | Designed | V0.3 |
| Adding state-level US driver's license patterns | Considered, rejected | Too varied, false-positive heavy |

---

## What we will NOT do

- **Ship telemetry, even anonymous.** The product premise breaks if we collect anything.
- **Cloud-process prompts.** Even with E2E encryption, the trust ask is too high for the threat model.
- **Add a "premium → unlocks more detectors" mechanic.** The community version ships every detector. Premium is purely orchestration / team features.
- **Accept code contributions that add network requests** without an explicit, off-by-default opt-in toggle and a code-review checklist.
