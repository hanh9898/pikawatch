# AGENTS.md

Guidance for agents editing this repository. When pikawatch reviews its own pull requests, this file is also the review rule set (read from the default branch only).

## What this repository is

Documentation only. The 0.0.1 prototype code was removed on 2026-12-18 and stays in git history at commit `f7b9289`. Do not add code here.

Exception: `.github/workflows/claude-review.yml` and `.github/workflows/claude.yml` run Claude Code Action to review pull requests and answer `@claude` mentions, until pikawatch can review itself. They are CI configuration, not product code.

## Rules

- Vietnamese for `docs/strategy/`, `docs/reference/` and `docs/adr/`; English for root docs and `docs/index.md`.
- Relative links must resolve. Check them before every commit.
- ADRs are append-only. A changed decision gets a new ADR that points at the old one.
- A number in the docs carries the measurement that produced it, or is labelled as a target.
- Write the target, not a state that does not exist. Never describe removed code as present.
- User-visible doc changes get a line under `Unreleased` in `CHANGELOG.md`.
- Agents never add `Signed-off-by`. Only a human certifies the Developer Certificate of Origin ([CONTRIBUTING.md](CONTRIBUTING.md)).
- New ADRs end with a Rollback section ([ADR-42](docs/adr/0042-feature-stages-and-rollback.md)).

## Macro check

`docs/strategy/macro.md` gives each principle a fixed code: `C` (core), `P` (Guiding Policy), `D` (Doctrine), `T` (Tenets), `N` (Non-Goals), `I` (checkable invariants). When reviewing a pull request, flag it if:

- It changes the meaning of a coded item without adding a new ADR.
- It adds a core responsibility, a write verb, a write target, a port or a contract field without an ADR that gives the core-line measurement (I1, I2, I7).
- It adds an option that loosens a safety boundary and can be set outside the operator's global config, or it changes a default to a less safe value without an ADR (I6, ADR-31).
- It contradicts a Non-Goal (N1–N10).
- It defines a fact in a second place. Contract fields live only in `docs/strategy/micro.md#contract`, packages only in `docs/reference/architecture.md`, decisions only in `docs/adr/`, and the feature table only in `docs/strategy/macro.md` (I9).
- It adds hidden state, or lets rules change without a human merge (I12).
- It adds a feature that is not behind `features.<name>` at stage `experimental`, off by default; or it moves a feature to `stable` without a stabilization report covering decisions, measurements, rollback, docs and contract tests (I13, ADR-42).
- It adds an ADR numbered 42 or later without a Rollback section.
- A commit written by a human has no `Signed-off-by`, or a commit written by an agent has one.
- Its description names no code it serves. Ask for the codes.

The ADR threshold is in `docs/adr/README.md` under "Khi nào cần ADR".

## Conventions

- One idea per sentence. Plain words; jargon goes to `docs/strategy/glossary.md`.
- Commit subjects in English, no emojis.
