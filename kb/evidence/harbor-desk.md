---
type: Implementation evidence
title: Compare the two Harbor Desk reply measures
owner: Mission Control Blood maintainers
revision: 22b76a57c4ca7e9aeface9e8c59b5f440d0e9d8f
method: Local Blood 0.0.27 checks, tests and native CLI on macOS arm64
evidence_ref: impact_tests.blood
limits: Fictional workspace and a small Turtle subset. No chat events or timing.
---

# Compare the two Harbor Desk reply measures

At [22b76a5](https://github.com/moonrockz/mission-control-blood/commit/22b76a57c4ca7e9aeface9e8c59b5f440d0e9d8f),
Blood 0.0.27 passed `blood check --offline` and `blood lint --dead`.
All ten [tests](../../impact_tests.blood) passed in both development and
release modes with verdict caching disabled.

A release build from a clean Git archive ran both [comparisons](../../README.md#try-it-locally)
under macOS `sandbox-exec` with network access and file writes denied.
The original [fixture](../../examples/harbor-desk/README.md) matched the
Scala inputs byte for byte.

| Starting point | Reachable dependents |
| --- | --- |
| First reply time | First reply report, pilot review |
| First human reply time | Premium promise, pilot review |
| Bot | First reply time, report, pilot review |
| Human agent | Both measures, report, promise, pilot review |

In a temporary copy, moving the promise to first reply time put it in both
senders’ JSON results. Removing the final period and then removing the
impact file each produced exit code 1, a diagnostic and empty stdout.

## Where Blood helped

- The [command](../../main.blood) declares its filesystem, environment and
  output needs. The compiler rejected a test that tried to load a workspace
  without a filesystem. Providing `SystemFs` reads the fixture. Providing
  `MemFs` lets the same loader read edited inputs without touching the originals.
- `Env.Test` and `Stdio.Capture` exercise the entry point with a missing
  workspace and check the exit code and both output streams in one test.
- `@derive(std.Json)` serializes the [typed path](../../impact.blood).
  The sender test decodes the result and checks the identifiers and source
  line for the promise. This JSON shape is local to this implementation.

## Limits

The installed compiler’s package search returned no first-party match
for RDF or Turtle. The reader covers the fixture syntax and keeps only the
labels and edges needed here. It cannot round-trip a graph. The traversal
stores full paths for display, so long chains can use quadratic space.
This run covers one small workspace on one platform. It establishes no
performance comparison, cross-platform guarantee or result for real chats.
