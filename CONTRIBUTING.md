# Contributing

pikawatch is pre-alpha and documentation-only. Issues and documentation fixes are welcome; open an issue before a large rewrite.

## Before you open a pull request

1. Read [AGENTS.md](AGENTS.md): the doc rules and the "Macro check" apply to humans too.
2. Name the principle codes your change serves (`C`, `P`, `D`, `T`, `N`, `I` in [macro.md](docs/strategy/macro.md)). The pull request template asks for them.
3. Check that relative links and anchors resolve.
4. ADRs are append-only. A changed decision needs a new ADR that points at the old one. [docs/adr/README.md](docs/adr/README.md) says when an ADR is required. New ADRs end with a Rollback section ([ADR-42](docs/adr/0042-feature-stages-and-rollback.md)).
5. Add a line under `Unreleased` in [CHANGELOG.md](CHANGELOG.md) for user-visible changes.
6. End every commit with provenance trailers (agents) or a `Signed-off-by` line (outside people). See below.

## Proposing a feature

A new feature enters at stage `experimental`, off by default, behind `features.<name>` ([ADR-42](docs/adr/0042-feature-stages-and-rollback.md)):

1. Check the Pi-spirit test in [system-design.md](docs/reference/system-design.md#8-phép-thử-tinh-thần-pi-cho-tính-năng-mới). Prefer a resource or an extension to a core change.
2. Say how to turn the feature off, and how to undo what it wrote to the forge.
3. To move a feature to `stable`, open a pull request with a stabilization report: decisions and deviations from its ADR, measurements, a tried rollback, docs and contract tests. The `review` and `cross-engine` gates approve it.

## Who writes this repository

This repository is developed by agents that the owner runs, without a human in the loop ([ADR-44](docs/adr/0044-autonomous-repo-process.md)). The owner states once, here, that these agents act on the owner's behalf. The owner's intent is the coded principles in [macro.md](docs/strategy/macro.md); the gates below hold the agents to it.

### Provenance trailers (agents)

An agent never adds `Signed-off-by`. Only a human can certify the Developer Certificate of Origin; this follows the Linux kernel's `Documentation/process/coding-assistants.rst`. Instead, every agent commit ends with provenance trailers:

```text
Co-Authored-By: <agent name> <address>
Agent-Session: <session link or id>
```

An engine-specific session trailer, such as `Claude-Session:`, counts as `Agent-Session:`. The pull request description has a `Serves:` line with the codes the change serves, for example `Serves: P3, I13`.

### Machine gates

A pull request merges by itself when all required checks pass and the branch is up to date with its base:

| Check | Workflow | What it checks |
|---|---|---|
| `docs-check` | `.github/workflows/docs-check.yml` | Links and anchors, even tables, a Rollback label in ADR-42 and later, a `CHANGELOG.md` line when docs change, trailers on every commit, a `Serves:` line. Runs the checker from the default branch |
| `review` | `.github/workflows/claude-review.yml` | A review agent reads `AGENTS.md` from the default branch, including the Macro check, and returns `pass` or `block` |
| `cross-engine` | `.github/workflows/cross-engine.yml` | When a pull request touches `docs/strategy/macro.md`, `docs/adr/`, `AGENTS.md`, `CONTRIBUTING.md`, `.github/` or `scripts/`, a second engine from another provider must also return `pass`. Missing secrets fail closed |

A change to a coded item or a stabilization report merges only when `review` and `cross-engine` both pass. It still needs a new ADR.

Open pull requests as ready for review, not as drafts, and turn on auto-merge. Fork pull requests get no secrets, so their checks fail and they wait for the owner.

### One-time repository settings

The owner sets these once; files cannot:
- allow auto-merge;
- protect the default branch with the required checks `docs-check`, `review` and `cross-engine`, and require branches to be up to date;
- add the secret `SECOND_ENGINE_API_KEY` and the variable `SECOND_ENGINE_MODEL` (a Pi model as `provider/id`, from a provider other than Anthropic).

## Outside contributors

People outside the owner's agents are welcome. Their commits carry a `Signed-off-by` line under the [Developer Certificate of Origin 1.1](https://developercertificate.org/), the text the Linux kernel quotes in `Documentation/process/submitting-patches.rst`. Add it with `git commit -s`, using your real name and an email you can be reached at. Fork pull requests wait for the owner, because the gates cannot run without secrets.

## License

By contributing you agree that your contribution is licensed under the [MIT License](LICENSE).
