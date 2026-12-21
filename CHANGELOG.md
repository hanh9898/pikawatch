# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## Unreleased

### Removed

- The 0.0.1 prototype code, its tests, fixtures, `package.json`, lockfile, `tsconfig.json`, CI workflow and dependency automation. The code stays in git history at commit `f7b9289`.

### Added

- ADR-11: Steward ships in 0.1, off by default, with config-driven scope. Its core `push` verb and sensitive-file policy are later replaced (ADR-14, then ADR-21).
- ADR-12: four run modes (`local`, `watch`, `ci`, `webhook`), coding agents as engines, and API key or OAuth credentials in 0.1.
- `macro.md`: adoption gates (owner on every MR, colleagues self-install, outside users).
- GitHub workflows for Claude Code Action: an automatic review of each non-draft pull request against `AGENTS.md` on the default branch, and replies to `@claude` mentions. Both need the `CLAUDE_CODE_OAUTH_TOKEN` repository secret. Actions are pinned to commit SHAs, and the review job runs with the workflow token, limited by its `permissions` block.
- `AGENTS.md`: an exception allowing the two Claude Code Action workflows in this documentation-only repository.

### Changed

- ADR-13 to ADR-19 record the macro review decisions: configuration is data only; Steward suggests by default and pushes only when branch CI gets no secrets; shell rules follow two trust levels; `defect-only` is dropped; contract tests per port replace the test matrix; the forge writer's verb list is closed; Finding gains `range`, `scope` and head-file evidence and freezes before 1.0.
- `macro.md` keeps principles only: version notes, decision lists and the trade-off location column are removed; architecture moves to `docs/reference/architecture.md`; Pi principles R10, R11 and R16 are added.
- `micro.md` is the single home of contract fields; it gains CI log and assigned-MR reads, forge capability flags, the rule merge order, the trust-level table and an engine version check.
- `macro.md` crux moves from clean comments to safety with three parties (repository owner, merge request author, engine); running on the user's own tools and a small self-built part become constraints. Clean comments stay a minimum condition. PR-Agent and engine vendors' actions are added as alternatives. Milestone 0.2 becomes measured stewardship, measured against a baseline and by the rate of applied suggestions.
- The repository is documentation only. Entry docs and every document that described the prototype as present were rewritten.
- `macro.md` is reorganised, and release channels moved to `micro.md`.
- ADR-20 to ADR-23 record the second macro review: extensions are trusted code installed by the operator and never loaded from the reviewed repository, and token scope is the operator's choice; the core loses the `push` verb, so Steward patches are suggestions on the forge or are applied in the operator's local worktree (ADR-14 is replaced); the marker belongs to the core and the core test keeps three measured invariants; the evidence rule is described as blocking invented quotes, and merge-request-level findings must quote the diff.
- ADR-24: in `ci`, whoever can push the source branch controls the pipeline, so shell rules there only stop diff content; untrusted authors need `webhook`. ADR-20 leaves token scope to the operator and documents how to narrow it.
- `macro.md` no longer claims all four run modes work with `Developer` access: `local` and `watch` do, while `ci` and `webhook` need a higher role once. Sources are in `micro.md`.
- `macro.md` compares PR-Agent from its README and configuration: identity is configurable there too. Unique attributes are rewritten as the advantages Pi claims over other harnesses, applied to a review bot, each with its Pi counterpart and any checked comparison. Operational trade-offs move to `micro.md`; the gate goal of fewer manual approvals is dropped; adoption gate 1 becomes a condition to close 0.1, with a cut rule that finishes `local` and `watch` first.
- ADR-25 to ADR-28 record the third macro review: engine credentials are kept like Pi does, including Claude subscription OAuth, and the conflict with Anthropic's terms is stated with quotes; the self-built Native Engine is dropped and existing coding agents (Pi, Claude Code) are wrapped as separate processes; engine config files on the merge request branch are replaced with the default-branch versions before a job; Steward runs only on merge requests whose author can push and skips forks, and patches are stated to be outside the evidence rule.
- `macro.md` unique attributes now compare each item with PR-Agent and Claude Code Action and name three checked differences; durable advantages, How-to-Win and milestone 0.2 metrics follow them. The promise of no duplicates from concurrent runs is limited to one run mode, the CI box is described as a separate user or container inside the job, and the run log records the exact engine command.
- `macro.md` unique attributes now carry checked comparisons for every item: minimal core, no hidden context, replay and pinned installs were compared against PR-Agent 0.51.0 and Claude Code Action source files.
- `docs/reference/system-design.md`: the 58 adopted features grouped into 11 groups by layer, with Mermaid diagrams of the Pi ecosystem, the Pikawatch ecosystem in the same shape, one run, trust boundaries, config and rule layers, and the learning loop, plus a Pi-to-Pikawatch mapping table.
- ADR-41: ten creative features. In 0.1: a refute pass before posting, through another engine or the same one, and engine transcripts as HTML. In 0.2: bugs reproduced by a failing test the shell runs, mutation testing on changed lines, confidence calibration from real feedback, a preview of rule changes replayed on past MRs, rules mined from past human reviews, and notes when a fixed bug comes back. In 0.3: semantic conflicts between open MRs, checked by a trial merge, and in-toto review attestations.
- ADR-39 and ADR-40: ten more features, from PR-Agent, GitLab Duo, Claude Code Action and Backlog.com. In 0.1: per-glob review instructions, real false-positive rates from reactions and replies, `json` and `codequality` output, a resolvable summary thread on GitLab, model score and verdict that can only turn the gate red, and ticket context from Backlog.com. In 0.2: learning from feedback through `AGENTS.md` patches a human merges, scheduled jobs, docs sync when a public API changes, and `sarif` output. In 0.3: issue triage, the only extension allowed to comment and label on issues.
- ADR-38: nine more PR-Agent features. `webhook` must verify events (GitLab token, GitHub HMAC signature) and refuses to start without a secret. In 0.1: follow-up `ask` questions reopen the engine session, a deterministic option to resolve threads whose line changed, a diagram and walkthrough in `describe`, commit messages in jobs, engine options (thinking, timeout, retries, extra arguments) and per-command instructions. In 0.2: per-commit review. In 0.3: secret providers. More forges are not adopted.
- ADR-37: ten more PR-Agent features. In 0.1: a since-last-review summary, a check against linked issues, CI logs and artifacts in review jobs as an evidence source, review of a diff or working tree before push, trigger options that skip drafts and base-merge pushes by default, progress status and failure comments, and `config` and `help` commands. In 0.3: an organisation settings repository, per-directory config and submodules or allowlisted sibling repositories as read-only context.
- ADR-35 and ADR-36: nine more PR-Agent features. In 0.1: ignore filters, incremental review, response language, optional review sections, a deterministic risk check and a custom CA bundle. In 0.2: labels through a fifth verb, `label`, limited to an operator allowlist; changelog and docstring tasks for Steward; an OpenTelemetry exporter and notification channels. Model routing is not adopted. ADR-35 corrects ADR-32, which said labels could be an extension.
- ADR-31 replaces ADR-13: users get as many options as possible, with safe defaults; safety boundaries stay out of config without an ADR, and options that loosen them are operator-only. Tenet 4 becomes "many options, safe defaults".
- ADR-32 to ADR-34: `macro.md` lists the 10 core PR-Agent features Pikawatch must match in 0.1, next to its own features. New pieces: a fourth forge verb, `description`, which writes only a marked block of the merge request description (ADR-33); `review`, `ask` and `describe` commands from comments, with callers set by `commands.callers` and defaulting to people who can push (ADR-34); large merge requests reviewed in part with unreviewed files listed; linked issues read by the forge reader.
- ADR-29 and ADR-30 add what a coding agent gives over PR-Agent, checked in PR-Agent 0.51.0 code: the shell runs the repository's verify commands in a sandbox for merge requests whose author can push, findings may quote that output, and a Steward patch that turns a passing command red is dropped; the log records the engine session so the operator can reopen it. `macro.md` unique attributes also compare reading beyond the diff and full team skills, and the 0.1 eval set gains cases whose bug lies outside the hunk.
- `macro.md` trade-offs gain a table of what Pikawatch gives up against PR-Agent 0.51.0, checked in its code: more model calls per review, a larger attack surface, engine CLIs to install, fewer forges and commands, and features PR-Agent already ships. Milestone 0.1 adds a published side-by-side run on the same eval set.
- Wording of all Vietnamese docs and every ADR is rewritten without changing decisions: common industry terms stay in English (core, shell, sandbox, forge writer, verb, operator, trust level, replay, stale), long sentences are split, ADR labels become Context, Decision, Evidence and Consequences, and the glossary lists the kept terms. Some `micro.md` headings and their anchors are renamed (`#contract`, `#run-mode-và-shell`, `#release`).

## 0.0.1 - 2026-12-18

First npm release of the pre-alpha prototype, for Bun (TypeScript sources). No CLI or forge adapters yet.

### Added

- Prototype core: head reconciler, evidence rule, hidden finding marker, engine runner with empty environment and timeout.
- Built-in extensions: verify, dedupe, cap, identity, gate.
- Outer circuit breaker, fake forge, fake engines, property tests and replay experiments.
