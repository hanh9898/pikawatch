# pikawatch

A self-hosted merge request review runtime. A pika gathers hay before winter; pikawatch gathers evidence before it says anything.

> **Status: design and process.** This repository holds the design of pikawatch. The code lives in [hanh9898/pikawatch-runtime](https://github.com/hanh9898/pikawatch-runtime). The 0.0.1 prototype code was removed from this repository on 2026-12-18 and stays in git history at commit `f7b9289`.

## What it is

- **A reconciler, not an agent.** pikawatch watches merge request heads, hands each head to an engine, and reconciles the engine's findings with what is already on the forge. The agent loop belongs to the engine, which you can swap.
- **No evidence, no comment.** A finding is posted only if it quotes a passage that exists in the diff or in a file at the merge request head. The rule blocks invented quotes, not wrong claims.
- **The forge is the source of truth.** Every comment carries a hidden marker, so a crash, a duplicate webhook or a CI runner with no cache does not post the same finding twice.
- **Engines never hold the token.** The engine runs as a separate process and gets only its model credential; only the core holds the forge token. Isolation is done by an outer box (user, container or sandbox), not by in-process checks.
- **Everything else is an extension**: verify, dedupe, cap, identity, gate.

Inspired by [Pi](https://github.com/earendil-works/pi) (small core, extensions over features) and by hosted review bots such as CodeRabbit.

## Documents

| File | Content |
|---|---|
| [docs/strategy/macro.md](docs/strategy/macro.md) | Positioning, doctrine, architecture, milestones, verification (Vietnamese) |
| [docs/strategy/micro.md](docs/strategy/micro.md) | Spec for 0.1: contracts, marker, run modes, settings, eval, release (Vietnamese) |
| [docs/strategy/glossary.md](docs/strategy/glossary.md) | Terms and sources (Vietnamese) |
| [docs/strategy/pi-audit-report.md](docs/strategy/pi-audit-report.md) | The Pi yardstick and the measurements taken on the prototype (Vietnamese) |
| [docs/adr/README.md](docs/adr/README.md) | Product decisions (Vietnamese) |
| [model.md](https://github.com/hanh9898/pikawatch-runtime/blob/main/docs/reference/model.md) | Object model and target repository layout, in the code repository (Vietnamese) |
| [architecture.md](https://github.com/hanh9898/pikawatch-runtime/blob/main/docs/reference/architecture.md) | Packages, deletion test and contract freeze schedule, in the code repository (Vietnamese) |
| [docs/index.md](docs/index.md) | Documentation index |
| [hanh9898/pikawatch-runtime](https://github.com/hanh9898/pikawatch-runtime) | The product code and its reference docs |

## Layout

```
docs/
├─ index.md
├─ strategy/    macro, micro, glossary, pi-audit-report
└─ adr/         the index and the product decisions

Reference docs (architecture, model, system design) live in hanh9898/pikawatch-runtime under docs/reference/.
```

## License

[MIT](LICENSE)
