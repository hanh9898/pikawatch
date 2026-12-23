## What and why

## Macro codes

Serves: <!-- codes from docs/strategy/macro.md, for example P3, I13 -->

Closes #<!-- issue number, if any -->

- Does it touch the core (C1–C5) or change a coded item? If yes, which ADR comes with it?
- Does every new part pass the deletion test (`https://github.com/hanh9898/pikawatch-runtime/blob/main/docs/reference/architecture.md#deletion-test`)?
- New feature: is it behind `features.<name>` at `experimental`? How is it turned off, and how is what it wrote to the forge undone?

## Checks

- [ ] Relative links resolve
- [ ] No removed code is described as present
- [ ] ADRs untouched, or a new ADR points at the old one
- [ ] `CHANGELOG.md` updated for user-visible changes
- [ ] Agent commits carry `Co-Authored-By` and a session trailer; outside people's commits carry `Signed-off-by` (see `CONTRIBUTING.md`)
