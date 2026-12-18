# AGENTS.md

Guidance for coding agents working on this repository. When pikawatch reviews its own pull requests, this file is also the review rule set (read from the default branch only).

## Commands

- `bun install`
- `bun run typecheck`
- `bun test`
- `bun run check` runs both; run it before every commit.
- `bun run replay:ephemeral` and `bun run experiments` reproduce the numbers cited in `docs/strategy/`.

## Layer rules

- `core/` stays small. A change to `core/` needs a measurement (a test or replay that fails without it) and an ADR entry in `docs/strategy/macro.md` Appendix C.
- Extensions in `ext/` use the `Hooks` interface only and never import from each other.
- Only the forge writer holds the token. Engines receive a `Job` with no credentials and run with an empty environment.
- No in-process permission checks for engines; isolation belongs to `box/` and the deployment.
- A finding without evidence that exists in the diff is never posted.

## Conventions

- TypeScript, ES modules, tabs. Code comments, commit subjects and PR text in English.
- Recorded fixtures in `test/fixtures/` are append-only.
- User-visible changes get a line under `Unreleased` in `CHANGELOG.md`.
