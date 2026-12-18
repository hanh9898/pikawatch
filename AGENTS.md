# AGENTS.md

Guidance for agents editing this repository. When pikawatch reviews its own pull requests, this file is also the review rule set (read from the default branch only).

## What this repository is

Documentation only. The 0.0.1 prototype code was removed on 2026-12-18 and stays in git history under the tag `prototype-0.0.1`. Do not add code here.

## Rules

- Vietnamese for `docs/strategy/`, `docs/reference/` and `docs/adr/`; English for root docs and `docs/index.md`.
- Relative links must resolve. Check them before every commit.
- ADRs are append-only. A changed decision gets a new ADR that points at the old one.
- A number in the docs carries the measurement that produced it, or is labelled as a target.
- Write the target, not a state that does not exist. Never describe removed code as present.
- User-visible doc changes get a line under `Unreleased` in `CHANGELOG.md`.

## Conventions

- One idea per sentence. Plain words; jargon goes to `docs/strategy/glossary.md`.
- Commit subjects in English, no emojis.
