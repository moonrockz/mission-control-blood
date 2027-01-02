---
type: Implementation evidence
title: Check Mission Control against Moon-Lander Blood 0.15.0
owner: Mission Control Blood maintainers
revision: aacb2982b3faa983a80df364c1fe04f76ec8210f
method: Blood 0.0.30 on macOS arm64, release CLI comparison and local Chrome replay
evidence_ref: tests/explorer.py
limits: Local consumer checks for the core host and mediator. Optional packages and other platforms were outside this run.
---

# Check Mission Control against Moon-Lander Blood 0.15.0

The [Moonrockz example](../../examples/moonrockz/README.md) points from host
failures to the diagnostic check and from successful completion to the JSON
output check. Both checks passed on the following builds.

| Mission Control Blood | Moon-Lander Blood core |
| --- | --- |
| Baseline `e317956f8f560327e438f78f24311ed9a8df27b0` | [0.8.0 at 0780df2](https://github.com/moonrockz/moon-lander-blood/tree/0780df22490c86b9d44b137c521d3ef2eaca6264/pkg/moon_lander) |
| Upgrade `aacb2982b3faa983a80df364c1fe04f76ec8210f` | [0.15.0 at c9d8db7](https://github.com/moonrockz/moon-lander-blood/tree/c9d8db7a24c1f84df05a31e73d6699f9c0478f37/pkg/moon_lander) |

Only the Git revision in [package.blood](../../package.blood) and the core
entry in [package.lock](../../package.lock) changed between builds. Fetching
the seven locked dependencies left the lock unchanged. The compiler reported
no host capabilities or FFI for `moon_lander`.

## Observations

- The release binaries ran against identical inputs under macOS
  `sandbox-exec` with file writes and network access denied. Exit status,
  stdout and stderr matched byte for byte on 35 successes and seven failures.
- For Harbor Desk, Moonrockz and Morphir, both operations matched in text
  and JSON via the qualified commands and aliases. Each `tool call` returned
  the same JSON as its qualified command. The remaining successes covered
  help, the JSON tool list, both JSON descriptions and the Harbor Desk sender
  comparison. The Moonrockz comparison also matched the saved
  [text](selected-folders/compare.txt) and [JSON](selected-folders/compare.json).
- A misplaced flag, missing second folder, unknown term and blank operand
  each returned 1 with empty stdout and a human-readable diagnostic. Tool
  calls with malformed JSON, repeated roots and an unknown term also returned
  1 with empty stdout. Their error codes were `InvalidRequest`, `InvalidRequest`
  and `UnknownTerm`, respectively.
- Frozen offline check and dead-code lint passed. All 32 native tests
  passed in development and release modes with verdict caching disabled.
  The [release smoke checks](../../.github/workflows/ci.yml) passed locally.
  In a separate loopback session, the [Chrome test](../../tests/explorer.py)
  replayed copied commands and matched the UI's JSON against the upgraded CLI.

## Integration notes

The [host](https://github.com/moonrockz/moon-lander-blood/blob/c9d8db7a24c1f84df05a31e73d6699f9c0478f37/pkg/moon_lander/hosting/hosting.blood#L121-L165)
retains `Host.run` and delegates to `run_until`. Mission Control's synchronous
commands need no external stop callback. The mediator source was identical
at both pins. The new worker and shutdown failure stages require no change
here because the CLI matches on the error category.

Two translations remain in [the CLI adapter](../../main.blood). The host
uses status 2 for usage and configuration failures, while Mission Control
uses 1. Host application errors carry a string, so the [session](../../cli.blood)
retains the typed `Problem` for tool callers. A way to preserve a typed error
through the host would let the adapter report its code without this extra state.
