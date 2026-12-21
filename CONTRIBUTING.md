# Contributing

pikawatch is pre-alpha and documentation-only. Issues and documentation fixes are welcome; open an issue before a large rewrite.

## Before you open a pull request

1. Read [AGENTS.md](AGENTS.md): the doc rules and the "Macro check" apply to humans too.
2. Name the principle codes your change serves (`C`, `P`, `D`, `T`, `N`, `I` in [macro.md](docs/strategy/macro.md)). The pull request template asks for them.
3. Check that relative links and anchors resolve.
4. ADRs are append-only. A changed decision needs a new ADR that points at the old one. [docs/adr/README.md](docs/adr/README.md) says when an ADR is required. New ADRs end with a Rollback section ([ADR-42](docs/adr/0042-feature-stages-and-rollback.md)).
5. Add a line under `Unreleased` in [CHANGELOG.md](CHANGELOG.md) for user-visible changes.
6. Sign off every commit (see below).

## Proposing a feature

A new feature enters at stage `experimental`, off by default, behind `features.<name>` ([ADR-42](docs/adr/0042-feature-stages-and-rollback.md)):

1. Check the Pi-spirit test in [system-design.md](docs/reference/system-design.md#8-phép-thử-tinh-thần-pi-cho-tính-năng-mới). Prefer a resource or an extension to a core change.
2. Say how to turn the feature off, and how to undo what it wrote to the forge.
3. To move a feature to `stable`, open a pull request with a stabilization report: decisions and deviations from its ADR, measurements, a tried rollback, docs and contract tests.

## Sign your work: Developer Certificate of Origin

Every commit that lands on the default branch carries a `Signed-off-by` line from a human. The line certifies the [Developer Certificate of Origin 1.1](https://developercertificate.org/), the same text the Linux kernel uses in `Documentation/process/submitting-patches.rst`. In short, you certify that you wrote the contribution or have the right to submit it under the project's license, and that the record of your contribution, sign-off included, is public and kept.

Add the line with `git commit -s`:

```text
Signed-off-by: Your Name <you@example.org>
```

Use your real name and an email you can be reached at. To sign off commits already on a branch, run `git rebase --signoff <base>`.

### Commits written by an agent

An agent must not add `Signed-off-by`. Only a human can certify the DCO. This follows the Linux kernel's rule in `Documentation/process/coding-assistants.rst`. The human who asked the agent for the change:
- reviews everything the agent wrote;
- takes responsibility for it;
- adds their own `Signed-off-by`, either on the branch with `git rebase --signoff` or in the squash-merge message.

## Roles

The ladder below is a target. Today there is one maintainer, listed in [.github/CODEOWNERS](.github/CODEOWNERS).

| Role | What they do | How to get there | Where it is recorded |
|---|---|---|---|
| Contributor | Opens issues and pull requests | A signed-off pull request | Git history |
| Reviewer | Reviews pull requests in an area (strategy docs, ADRs, reference) and checks the Macro check | A history of merged pull requests and reviews in that area; a maintainer invites | `.github/CODEOWNERS` for that path |
| Maintainer | Approves and merges. Approves changes to coded items and stabilization reports | A history as reviewer; maintainers agree | `.github/CODEOWNERS` |

Once there is more than one maintainer, a change to a coded item or a stabilization report needs approval from a maintainer who did not write it.

## License

By contributing you agree that your contribution is licensed under the [MIT License](LICENSE).
