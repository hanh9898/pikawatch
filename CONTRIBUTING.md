# Contributing

pikawatch is pre-alpha. Issues and documentation fixes are welcome; open an issue before a large rewrite.

## Where the code lives

The product code lives in [hanh9898/pikawatch-runtime](https://github.com/hanh9898/pikawatch-runtime) as one npm package, `pikawatch`. This repository keeps the strategy, the ADRs and the plans. Escalation issues for both repositories are opened here.

## Before you open a pull request

1. Read [AGENTS.md](AGENTS.md): the doc rules and the "Macro check" apply to humans too.
2. Name the principle codes your change serves (`C`, `P`, `D`, `T`, `N`, `I` in [macro.md](docs/strategy/macro.md)). The pull request template asks for them.
3. Check that relative links and anchors resolve.
4. ADRs are append-only and record product direction only. A changed decision needs a new ADR that points at the old one. [docs/adr/README.md](docs/adr/README.md) says when an ADR is required and where other decisions go. New ADRs end with a Rollback section ([ADR-42](docs/adr/0042-feature-stages-and-rollback.md)).
5. Add a line under `Unreleased` in [CHANGELOG.md](CHANGELOG.md) for user-visible changes.
6. End every commit with provenance trailers (agents) or a `Signed-off-by` line (outside people). See below.

## Proposing a feature

A new feature enters at stage `experimental`, off by default, behind `features.<name>` ([ADR-42](docs/adr/0042-feature-stages-and-rollback.md)):

1. Check the Pi-spirit test in [system-design.md](https://github.com/hanh9898/pikawatch-runtime/blob/main/docs/reference/system-design.md#8-phép-thử-tinh-thần-pi-cho-tính-năng-mới). Prefer a resource or an extension to a core change.
2. Say how to turn the feature off, and how to undo what it wrote to the forge.
3. To move a feature to `stable`, open a pull request with a stabilization report: decisions and deviations from its ADR, measurements, a tried rollback, docs and contract tests. The `review` and `cross-engine` gates approve it.

## Who writes this repository

This repository is developed by agents that the owner runs, without a human in the loop. The owner states once, here, that these agents act on the owner's behalf. The owner's intent is the coded principles in [macro.md](docs/strategy/macro.md); the gates below hold the agents to it. A session that runs with the owner's own account counts as the owner's own work. The repository process these agents follow lived in two removed ADRs until 23/12/2026; those texts stay at `https://github.com/hanh9898/pikawatch/tree/e9b5a3b/docs/adr`.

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
| `docs-check` | `.github/workflows/docs-check.yml` | Links and anchors, even tables, a Rollback label in ADR-42 and later, a `CHANGELOG.md` line when docs change, trailers on every commit, a `Serves:` line, plan steps only marked done, `AGENTS.md` length. Fails while the circuit breaker or a critical escalation is open. Runs the checker and `.github/swarm.json` from the default branch |
| `review` | `.github/workflows/claude-review.yml` | A review agent reads `AGENTS.md` from the default branch, including the Macro check, and returns `pass` or `block` |
| `cross-engine` | `.github/workflows/cross-engine.yml` | When a pull request touches `docs/strategy/macro.md`, `docs/adr/`, `AGENTS.md`, `CONTRIBUTING.md`, `.github/` or `scripts/`, a second engine from another provider must also return `pass`. Missing secrets fail closed |

A change to a coded item or a stabilization report merges only when `review` and `cross-engine` both pass. It still needs a new ADR.

Gate files (`.github/`, `scripts/`, `AGENTS.md`, `CLAUDE.md`) also need the owner's approval through `CODEOWNERS`. The swarm cannot loosen its own gates. The owner merges a gate-file pull request with admin rights.

Open pull requests as ready for review, not as drafts, and turn on auto-merge. Fork pull requests get no secrets, so their checks fail and they wait for the owner. A `pull_request` workflow runs the workflow file of the pull request itself, so anyone who can push a branch here can read the repository secrets before anyone approves.

### Where the owner stands

The owner does not review every change. The owner:
- approves pull requests that touch gate files;
- answers escalation issues;
- reopens the circuit breaker;
- handles fork pull requests.

Agents push and open pull requests as the owner's GitHub App, not as the owner's account. GitHub does not let the author of a pull request approve it, so this keeps the owner's approval meaningful. A session that pushes and opens pull requests with the owner's account is counted as the owner's own work.

### Escalation and the circuit breaker

| Kind | When | Starts at |
|---|---|---|
| `emergency` | Signs of prompt injection, or a change that would weaken a gate | `severity:critical` |
| `decision` | A coded item could change in more than one valid direction | `severity:high` |
| `blocked` | The same pull request was blocked several times in a row (`escalation.maxConsecutiveBlocks`) | `severity:medium` |

- The `escalate` job in `claude-review.yml` opens these issues from the review verdict. Agents may also open them.
- The `escalation` workflow raises an issue one level when nobody adds the `ack` label within `escalation.reraiseAfterHours`.
- While any `severity:critical` escalation is open, `docs-check` fails and nothing merges. Close the issue to resume. The `pause-sync` workflow re-runs `docs-check` on open pull requests whenever the pause may change, so an earlier green result cannot be used to merge.
- The circuit breaker counts `Revert "` commits in the last `breaker.window` merges. At `breaker.maxReverts`, only revert pull requests merge until the owner sets `breaker.resetAfter` to a commit SHA. A pull request that changes only that field, to a new commit SHA (at least 7 characters) on the default branch that actually closes the breaker, passes it; it still needs the owner's approval as a gate file.
- The thresholds live in `.github/swarm.json` and are targets, to be tuned from measurements.

### Plans and drift

- Work that needs several pull requests gets a plan in [docs/plans/](docs/plans/README.md).
- The `gardener` workflow scans the default branch for drift every week and files what it finds as an issue labelled `gardening`.

### One-time repository settings

The owner sets these once; files cannot:
- allow auto-merge;
- add a ruleset on the default branch:
  - required checks `docs-check`, `review` and `cross-engine`;
  - branches must be up to date;
  - pull requests required, with 0 approvals and "Require review from Code Owners" on;
- create a GitHub App for the agents, install it on this repository, and run the swarm with its token;
- set the repository variable `SWARM_BOT_LOGINS` to `*`, so the `review` check accepts pull requests from any bot. Fork pull requests are refused first, so only bots that can push a branch here reach it; installing an App with write access is therefore a trust decision. Never set `allowed_bots` in `claude.yml`, which anyone's App can trigger with a comment. To narrow it, name the bots, or delete the variable to allow none;
- add the secret `SECOND_ENGINE_API_KEY` and the variable `SECOND_ENGINE_MODEL` (a Pi model as `provider/id`, from a provider other than Anthropic).

To turn a gate off: turn off auto-merge, turn off "Require review from Code Owners" in the ruleset, disable the `escalation` and `gardener` workflows, and set `breaker.maxReverts` to `0` in `.github/swarm.json`.

## Outside contributors

People outside the owner's agents are welcome. Their commits carry a `Signed-off-by` line under the [Developer Certificate of Origin 1.1](https://developercertificate.org/), the text the Linux kernel quotes in `Documentation/process/submitting-patches.rst`. Add it with `git commit -s`, using your real name and an email you can be reached at. Fork pull requests wait for the owner, because the gates cannot run without secrets.

## License

By contributing you agree that your contribution is licensed under the [MIT License](LICENSE).
