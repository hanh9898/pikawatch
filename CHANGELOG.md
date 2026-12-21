# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## Unreleased

### Removed

- The 0.0.1 prototype code, its tests, fixtures, `package.json`, lockfile, `tsconfig.json`, CI workflow and dependency automation. The code stays in git history at commit `f7b9289`.

### Added

- ADR-11: Steward ships in 0.1, off by default, with a core `push` verb and config-driven scope and sensitive-file policy with safe defaults.
- ADR-12: four run modes (`local`, `watch`, `ci`, `webhook`), coding agents as engines, and API key or OAuth credentials in 0.1.
- `macro.md`: adoption gates (owner on every MR, colleagues self-install, outside users).
- GitHub workflows for Claude Code Action: an automatic review of each non-draft pull request against `AGENTS.md` on the default branch, and replies to `@claude` mentions. Both need the `CLAUDE_CODE_OAUTH_TOKEN` repository secret. Actions are pinned to commit SHAs, and the review job runs with the workflow token, limited by its `permissions` block.
- `AGENTS.md`: an exception allowing the two Claude Code Action workflows in this documentation-only repository.

### Changed

- `macro.md` crux moves from clean comments to running on the user's own engine and identity with `Developer` access; clean comments stay a core invariant. PR-Agent and engine vendors' actions are added as alternatives. Milestone 0.2 becomes measured stewardship.
- The repository is documentation only. Entry docs and every document that described the prototype as present were rewritten.
- `macro.md` is reorganised into six sections; architecture (packages, deletion test, frozen contracts) is its own section, and release channels moved to `micro.md`.

## 0.0.1 - 2026-12-18

First npm release of the pre-alpha prototype, for Bun (TypeScript sources). No CLI or forge adapters yet.

### Added

- Prototype core: head reconciler, evidence rule, hidden finding marker, engine runner with empty environment and timeout.
- Built-in extensions: verify, dedupe, cap, identity, gate.
- Outer circuit breaker, fake forge, fake engines, property tests and replay experiments.
