# PromptShield · Development Progress

A condensed, week-by-week record of what's been built. Each section captures the decisions that aren't obvious from the code or commit history.

---

## Decisions locked

| Decision | Value | Rationale |
|---|---|---|
| Name | PromptShield | Picked over PromptGuard / Veil / Redactly / Privly |
| License | AGPL-3.0-or-later | Prevents closed-source forks incl. network deployment; commercial dual-license possible later |
| Package manager | pnpm | Strict deps + native monorepo support; required by content-script bundle separation |
| Framework | WXT 0.20 + React 18 | Cross-browser MV3 with HMR; React only inside shadow root + popup/options/onboarding |
| Build target | MV3 (Chrome 124+, Firefox via WXT) | MV2 is deprecated |
| Default mode | warn | Safest, most informative; redact requires confidence |
| Default sensitivity | medium | Recommended preset — checksum-validated PII + secrets |
| Privacy stance | 100% local, no telemetry, no network calls in the extension code | Enforced by code review |

---

## Week 1 — Scaffold

Set up the monorepo skeleton:

- `pnpm-workspace.yaml` with `apps/*` and `packages/*`
- Root `package.json` (private), shared `tsconfig.base.json`, Biome config
- AGPL-3.0 license file (downloaded from gnu.org)
- README + CONTRIBUTING
- `apps/extension/` — WXT scaffold with React 18 + TypeScript strict, popup/options/onboarding/background entrypoints
- `packages/detectors/` — pure TS, zero runtime deps
- First detector: OpenAI API key (`sk-…` with composition guard requiring digit + uppercase to avoid prose false-positives)
- Initial 18 tests, all passing
- Production build verified

Resolved during the week: `.output` → `output` rename (Chrome's "Load unpacked" picker hides dot-prefixed folders); pnpm 11 `allowBuilds` for esbuild + biome native binaries.

---

## Week 2 — Detector library expansion

Went from 1 → 15 detectors, 18 → 104 tests.

**Secrets (8)** OpenAI · Anthropic · GitHub (classic + fine-grained) · AWS · Stripe (live/test/whsec) · Google · Slack · JWT (regex + base64url header decode + `alg`/`typ` check)

**PII (6)** Email (obfuscated redaction) · Phone (TR + E.164 + US, overlap-safe) · Credit Card (Luhn + brand) · IBAN (mod-97) · US SSN (excludes 000/666/9XX) · TC Kimlik (TR algorithm)

**Crypto (1)** Private key blocks (RSA/EC/DSA/OPENSSH/PKCS#8/encrypted/PGP)

Shared utilities created: `luhn.ts`, `iban.ts` (mod-97 without BigInt via piecewise reduction), `tckn.ts`.

Registry precedence locked: high-precision prefix-anchored secrets first, then crypto blocks, then checksum-validated PII, then heuristic PII (phone) last.

---

## Week 3 — Multi-site support

Refactored the ChatGPT-only content script into a generic runtime parameterised by a `SiteAdapter` interface.

Added 5 more sites: Claude · Gemini · Perplexity · Copilot · DeepSeek. Each adapter is ~15 lines (just selector lists). Each entrypoint is ~10 lines (matches + adapter import).

Architecture:

- `content/adapters/types.ts` — SiteAdapter interface
- `content/adapters/<site>.ts` — selectors only
- `content/bootstrap.tsx` — shared runtime (storage sync, scan loop, send interception, MutationObserver, modal, redact)
- `content/dom.ts` — generic DOM helpers parameterised by adapter

Bundle: each content script is ~172 KB (React + detectors duplicated). Sharing via `web_accessible_resources` flagged as a future optimisation.

### DeepSeek-specific fix (post-week 3)

DeepSeek's send button is a `<div role="button">` with class `ds-icon-button` (plus compiled hash classes like `_52c986b`), and uses `aria-disabled="true"` rather than the standard `disabled` attribute. The original send-button detection missed it on all three counts.

Two-layer fix in `dom.ts::findSendButtonInEvent`:

1. Adapter selectors first (added `div[role="button"].ds-icon-button` to the DeepSeek adapter).
2. **Common-ancestor fallback**: any enabled `<button>` / `[role="button"]` that shares an ancestor with the prompt input within 8 DOM levels (excluding body/html). Bounded enough that false positives stay rare; permissive enough that future site changes don't break interception.

Also generalised the disabled check to consider both `.disabled` and `aria-disabled="true"`.

The click handler reuses the resolved button for replay so detection and replay can never disagree.

---

## Week 4 — UX polish + in-page overlay

The headline feature: **inline highlight overlay**. Grammarly-style severity-coloured underlines drawn directly over the prompt's pixel ranges using Range API + `getClientRects()`. For textareas (where Range API can't reach), a red glow border around the input instead. Overlay is a `position: fixed` body child with all-inline styles — no shadow root, no CSS file, immune to host-page CSS. rAF-batched updates on input/scroll/resize/ResizeObserver.

**Modal diff preview**: before/after of the redacted prompt right in the warn modal. Hidden in block mode (no bypass) and when prompt is empty.

**Per-finding ignore button**: small `×` on each finding row → adds the exact match value to a session-scope allowlist (`Set<string>` in store). scanText output filtered through allowlist before any UI update; `onAllowlistChange` listener forces a re-scan so badge/panel/highlights clear immediately.

**Polish**: findings in panel grouped by category (secret/pii/crypto) with subtle labels; green shield icon empty state.

**Tech debt cleanup**: replaced `globalThis` hack with `state.pendingPromptText` for modal text bridging.

Bundle: 154 → 314 KB during weeks 2-4 (widget UI + highlight engine added).

---

## Week 5 — Settings infrastructure

A typed settings layer (`apps/extension/src/shared/settings.ts`) flowing from a single source of truth into the popup, options page, onboarding wizard, and every content script.

**Settings schema**:
```ts
{
  enabled: boolean;
  mode: 'warn' | 'redact' | 'block';
  sensitivity: 'low' | 'medium' | 'high';
  detectorIds: Record<string, boolean>;   // per-detector overrides
  allowlist: string[];                     // persistent whitelist
  customPatterns: CustomPattern[];         // user-defined regex
  onboarded: boolean;
}
```

**Onboarding wizard** — 4 steps (Welcome → Sensitivity → Mode → You're all set). Dark UI, step indicator dots that grow on active, slide transitions between steps, brand block (logo + name + sub) anchored in header. Each option is a real `<button role="radio">` with icon, count from `SENSITIVITY_PRESETS`, sample chip strip, tone-coded colour, optional "Recommended" pill. The Mode step shows a faithful mini-modal preview for each option (Warn = three-choice dialog, Redact = strike-through diff + green toast, Block = no-bypass dialog). The final step has a copyable test value and clickable grid of all 6 supported sites.

**Options page** — six sections:
1. General — master toggle (animated switch), mode segmented control, sensitivity preset
2. Detectors — every universal detector grouped by category, severity pill + individual switch
3. **National IDs** — separate section with country code mono pill on each row, "Auto · your locale" tinted pill on the user's detected national ID; off-by-default for all others
4. Allowlist — chip-style list, Enter to add
5. Custom patterns — live regex validation, flags, severity, category
6. Sites + About + Reset

**Re-run entry points** — "Re-run onboarding" button in About + "Onboarding tour →" link in popup footer. (Initially the wizard could only be reached by reinstalling.)

**Locale-aware defaults** — `navigator.languages` region tag first, then 48-entry timezone fallback. `resolveEnabledIds()` combines: sensitivity preset (universal detectors) + user's locale national ID + per-detector overrides. Per-detector explicit boolean always wins.

---

## Dataset expansion (post-week 5)

The user's goal is a global English-language extension, so the dataset went from 11 → 21 national-ID countries and 8 → 28 cloud secrets.

### Round 1 (+16 detectors)

**National IDs (9)**: Brazil CPF · France NIR · UK NINO · Spain DNI/NIE · Italy Codice Fiscale · Germany Steuer-ID · India Aadhaar · Canada SIN · Australia TFN

**Cloud secrets (6)**: Twilio · SendGrid · Datadog · DigitalOcean · npm · PyPI

**Crypto (1)**: Ethereum Private Key (with entropy guard)

Sensitivity presets refactored: no longer hard-code TC Kimlik. National IDs flow via locale detection only.

### Round 2 (+24 detectors)

**National IDs (10)**: China Resident ID · Japan My Number · Korea RRN · Mexico CURP · Netherlands BSN · Poland PESEL · Sweden Personnummer · South Africa ID · Singapore NRIC/FIN · Hong Kong HKID

**Cloud secrets (14)**: GitLab · Atlassian (Jira/Confluence) · Linear · Notion · Shopify (4 variants) · Square (3 variants) · Telegram bot · Mailgun · Mailchimp · Sentry DSN · Postman · HashiCorp Vault · Sourcegraph · Replicate

Shared algorithms added: `verhoeff.ts` (Aadhaar) · `mod11.ts` (TFN, etc.) · `spanish-id.ts` (DNI letter calc) · `codice-fiscale.ts` (ODD/EVEN tables) · `cpf.ts` · `cn-id.ts` · `jp-mynumber.ts` · `kr-rrn.ts` · `mx-curp.ts` · `dutch-bsn.ts` · `pl-pesel.ts` · `se-personnummer.ts` · `sg-nric.ts` · `hk-hkid.ts`

Test fixtures use programmatic helpers (e.g. `computeCnId`, `computePesel`, `computeBsn`) so tests never depend on real people's IDs.

### Round 3 (+2 detectors)

**SSH Private Key** — dedicated detector beyond the PEM block detector: PuTTY `.ppk` files (`PuTTY-User-Key-File-N:` header + `Private-MAC:` trailer) and headerless OpenSSH bodies (base64 magic prefix `b3BlbnNzaC1rZXktdjEA`).

**Discord webhook URL** — full URL incl. `ptb.`/`canary.`/`discordapp.com` hosts.

---

## Onboarding redesign + widget polish (post-dataset)

**Onboarding** got a richer hero (floating animated shield with radial-glow + drop shadow), 3-column feature grid with icons (Lock/Eye/Microscope/Warn/Redact/Stop), mini-modal previews on each Mode option, a "You're all set" step with a copyable test value + grid of the 6 supported sites. Slide-in transitions between steps via CSS keyframes with direction-aware animation.

**Onboarding step transition shifts fixed**: stage `min-height` bumped to 560px (was 460), `will-change: transform, opacity` + `translateZ(0)` GPU layer hint on stage, all transforms migrated to `translate3d`, `.onb-actions` got `min-height: 56px` to absorb hint-less rows, hero float amplitude reduced to 3px over a 5s period.

**Onboarding card equalization**: dropped the inner accent ring (`box-shadow: 0 0 0 1px var(--accent)` was puffing the active card by ~2px); simplified sensitivity subtitles to just the count to avoid 3–4 line wraps in the narrow column; changed Warn subtitle from "Recommended" to "Confirm each time" to avoid duplicating the pill.

**Widget UI polish**: badge + panel + modal now share the visual language of the onboarding and options surfaces — local CSS variables on `.ps-root` mirror the options palette; panel header has a brand block (gradient logo + name + "Privacy firewall · `<mode>`"); empty state has a green radial-glow shield matching the "You're all set" hero; finding rows show severity pill (CRITICAL/HIGH/MEDIUM/LOW) in addition to left-border colour; categories get count chips; badge has a gradient icon tile + mode pill tinted per mode; modal grew (520px), layered shadows, glow on warn icon, primary button has glow + inset highlight.

---

## Numbers snapshot

| Metric | Value |
|---|---|
| Detectors | 57 |
| Tests | 229 (all passing) |
| Test files | 35 |
| AI sites supported | 6 |
| National-ID countries | 21 |
| Cloud secret services | 28 |
| Bundle size (extension) | 1.52 MB |
| Per content-script JS | ~200 KB |
| Per content-script CSS | ~10 KB |
| Commits to date | ~18 |
| WXT version | 0.20.26 |
| React version | 18.3.1 |
| Node minimum | ≥ 20 |
| pnpm minimum | ≥ 9 |

---

## Verification commands

```bash
pnpm test          # 229 tests in 31 files, ~1s
pnpm typecheck     # both packages, ~3s
pnpm build:extension   # 1.52 MB to apps/extension/output/chrome-mv3
```

Loading: `chrome://extensions` → Developer mode → Load unpacked → `apps/extension/output/chrome-mv3`.

Test secret (safe, synthetic): `sk-Aa1Bb2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj0Kk1Ll2Mm3Nn4Oo5Pp6`
