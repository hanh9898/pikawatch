# pikawatch

A self-hosted merge request review runtime. A pika gathers hay before winter; pikawatch gathers evidence before it says anything.

> **Status: pre-alpha prototype.** The core and its invariants are measured on fake engines and a fake forge. There is no CLI, no GitLab or GitHub adapter and no release yet. See the [roadmap in the strategy document](docs/strategy/macro.md).

## What it is

- **A reconciler, not an agent.** pikawatch watches merge request heads, hands each head to an engine, and reconciles the engine's findings with what is already on the forge. The agent loop belongs to the engine, which you can swap.
- **No evidence, no comment.** A finding is posted only if it quotes a line that exists in the diff.
- **The forge is the source of truth.** Every comment carries a hidden marker, so a crash, a duplicate webhook or a CI runner with no cache does not post the same finding twice.
- **Engines never hold the token.** The engine runs as a separate process with an empty environment; only the forge writer holds credentials. Isolation is done by an outer box (user, container or sandbox), not by in-process checks.
- **Everything else is an extension**: verify, dedupe, cap, identity, gate.

Inspired by [Pi](https://github.com/earendil-works/pi) (small core, extensions over features) and by hosted review bots such as CodeRabbit.

## Layout

```
core/        reconcile, evidence rule, finding key, engine runner, types
ext/         built-in extensions (verify, dedupe, cap, identity, gate)
box/         outer-process wrappers (circuit breaker)
adapters/    forge and engine adapters (fakes for now)
test/        property tests, replay experiments, recorded fixtures
docs/        strategy and the Pi audit report
```

## Try it

Library entry points (`pikawatch/core/reconcile.ts`, `pikawatch/ext/*.ts`, ...) ship as TypeScript for Bun: `bun add pikawatch`.

Requires [Bun](https://bun.sh) 1.4 or later.

```sh
bun install
bun run check              # typecheck + property tests
bun run replay:ephemeral   # CI runner without cache: dismissed comments are not reposted
bun run experiments        # replay a real 10-push PR, injection, hostile engine, breaker, timeout (macOS sandbox for one case)
```

Experiment results are written to `out/results.json`.

## Documentation

- [Strategy (Vietnamese)](docs/strategy/macro.md): positioning, doctrine, trade-offs, ADRs, object model and repo layout.
- [Pi audit report (Vietnamese)](docs/strategy/pi-audit-report.md): the measurements behind the core.

## License

[MIT](LICENSE)
