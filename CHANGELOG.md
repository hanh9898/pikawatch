# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## Unreleased

### Removed

- The 0.0.1 prototype code, its tests, fixtures, `package.json`, lockfile, `tsconfig.json`, CI workflow and dependency automation. The code stays in git history under the tag `prototype-0.0.1`.

### Changed

- The repository is documentation only. Entry docs and every document that described the prototype as present were rewritten.
- `macro.md` is reorganised into six sections; architecture (packages, deletion test, frozen contracts) is its own section, and release channels moved to `micro.md`.

## 0.0.1 - 2026-12-18

First npm release of the pre-alpha prototype, for Bun (TypeScript sources). No CLI or forge adapters yet.

### Added

- Prototype core: head reconciler, evidence rule, hidden finding marker, engine runner with empty environment and timeout.
- Built-in extensions: verify, dedupe, cap, identity, gate.
- Outer circuit breaker, fake forge, fake engines, property tests and replay experiments.
