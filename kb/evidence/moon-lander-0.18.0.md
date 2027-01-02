---
type: Implementation evidence
title: Check Mission Control against Moon-Lander Blood 0.18.0
owner: Mission Control Blood maintainers
revision: c1fb03c1673fe333679a4b7783fba0f0662f909a
method: Local Blood 0.0.30 checks, native and release tests, byte-for-byte release CLI comparison against e14f528 (0.15.0) and Chrome explorer replay on Windows ARM64
evidence_ref: tests/explorer.py
limits: Consumer check for the core host and mediator package on Windows ARM64. Optional Moon-Lander 0.16.0–0.18.0 packages (formats, sinks, tasks, persistence, process, policy, actors) are not yet wired into Mission Control Blood.
---

# Check Mission Control against Moon-Lander Blood 0.18.0

Upgraded the `moon_lander` dependency pin from `0.15.0` to `0.18.0` on top of
`e14f528`, keeping `rego.blood` at `v0.1.5` and zero host capabilities on
`moon_lander`.

| Mission Control Blood | Moon-Lander Blood core |
| --- | --- |
| Baseline `e14f528d57363418f383f44cf81f7054f340e1f0` | [0.15.0 at c9d8db7](https://github.com/moonrockz/moon-lander-blood/tree/c9d8db7a24c1f84df05a31e73d6699f9c0478f37/pkg/moon_lander) |
| Upgrade `c1fb03c1673fe333679a4b7783fba0f0662f909a` | [0.18.0 at e23ec96](https://github.com/moonrockz/moon-lander-blood/tree/e23ec963c598655e1afb594963ff30d2215f4b3b/pkg/moon_lander) |

Only the Git revision in [package.blood](../../package.blood) and the `moon_lander`
entry in [package.lock](../../package.lock) changed in the dependency graph
(hash `blake3:80afa95729ddd0d78f5190b955d9a3f785f33bd4dd0c9b40ed7ad6d3a7f75130`).
Fetching all eight locked dependencies verified cleanly with no lock drift.

## Observations

- Release binaries built from baseline `e14f528` (`0.15.0`) and upgrade `c1fb03c` (`0.18.0`) matched byte for byte in exit status, stdout and stderr across **36 CLI cases** (**25** exit-0 successes and **11** exit-1 cases covering policy error findings, misplaced flags, missing folders, unknown terms, blank operands, malformed JSON, repeated roots and missing policy files).
- `blood --frozen check --offline` passed with Blood `0.0.30 (#29ac5249)`.
- `blood --frozen lint --offline --dead` reported `0 lint findings` and `0 dead` definitions.
- `BLOOD_NO_VERDICT_CACHE=1 blood --frozen test --offline --engine native` passed `38/38`.
- `BLOOD_NO_VERDICT_CACHE=1 blood --frozen test --offline --engine native --release` passed `38/38`.
- `tests/explorer.py` passed in headless Chrome against the release binary (shell, command palette, themes, Impact explorer and Policy explorer, including CLI command replay).

## Integration notes

- Adopting `0.18.0` required no source changes in `main.blood`, `cli.blood` or `contracts.blood`.
- The `0.18.0` release makes `moon_lander.configuration` / `options` / `formats` (including marked secrets), `moon_lander.logging` / `sinks`, `moon_lander.eventing` / `persistence` / `tasks`, `moon_lander.process`, `moon_lander.policy` and `moon_lander.actors` available to future Mission Control Blood milestones without reimplementing platform primitives in this repository.
- Typed application error preservation across `Host` (first noted in the [0.15.0 notes](moon-lander-0.15.0.md#integration-notes)) remains tracked for `moon-lander-suite` / `moon-lander-blood`.