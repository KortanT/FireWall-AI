# Contributing to PromptShield

Thanks for considering a contribution. PromptShield is open source under AGPL-3.0.

## Ground rules

1. **No network calls in the extension.** Detection and redaction must run 100% locally. PRs that add fetch/XHR/WebSocket/RTC traffic from the extension will be rejected unless they go through an explicit, user-toggled opt-in.
2. **No telemetry.** Not even anonymous.
3. **Detectors must have tests.** Every new detector ships with positive + negative test cases.
4. **Conventional Commits.** `feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`.

## Setup

```bash
git clone <your-fork>
cd promptshield
pnpm install
pnpm dev
```

Load `apps/extension/.output/chrome-mv3` as an unpacked extension in Chrome (`chrome://extensions` → Developer mode → Load unpacked).

## Adding a new detector

1. Create `packages/detectors/src/<category>/<name>.ts` exporting a `Detector` object.
2. Add tests in `packages/detectors/src/<category>/<name>.test.ts` — at minimum 5 true positives and 5 true negatives.
3. Register it in `packages/detectors/src/index.ts`.
4. Run `pnpm test` and `pnpm typecheck`.

## Adding support for a new AI site

1. Create `apps/extension/entrypoints/content/<site>.content.ts`.
2. Define the matches in WXT config (manifest host permissions).
3. Implement the prompt-input hook (each site has its own DOM — document it).
4. Smoke test in dev mode.

## Code style

Biome is the formatter and linter. Run `pnpm format` before committing.

## Reporting security issues

Do **not** open public issues for security vulnerabilities. Email the maintainer (see repo `SECURITY.md` once published).
