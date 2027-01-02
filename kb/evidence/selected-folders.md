---
type: Implementation evidence
title: Compare selected folders and explain an upgrade review
owner: Mission Control Blood maintainers
revision: 101e88bad3d1e450d9f42bc86594ae22469c0ae0
method: Clean Git archive, native Blood 0.0.30 tests and sandboxed release CLI on macOS arm64
evidence_ref: folders_tests.blood
limits: Local Turtle subset and authored declarations. No build or compatibility test of an upgraded consumer.
---

# Compare selected folders and explain an upgrade review

At `101e88b`, the [selected folders milestone](https://github.com/moonrockz/mission-control-suite/blob/0ad840922108b9a58d8b631941735fa448f2e38f/kb/milestones/blood-folders.md)
was exercised with Moon-Lander Blood 0.8.0. The frozen offline check and
dead-code lint passed. All 22 native tests passed in development and
release modes with verdict caching disabled.

## What changed the review

The [Moonrockz example](../../examples/moonrockz/README.md) identifies the
source revisions and commands. The release binary exited with status 0
and empty stderr for both comparisons. In a temporary copy at the same
relative paths, I appended `local:json mc:depends-on host:failures .` to
the consumer's [checks](../../examples/moonrockz/mission-control-blood/.mission-control/impact/checks.ttl).

| Input | Reached from host failures | Reached from successful completion | Output |
| --- | --- | --- | --- |
| Original | Diagnostic check, review | JSON check, review | [Text](selected-folders/compare.txt) and [JSON](selected-folders/compare.json) |
| Added edge | Diagnostic check, JSON check, review | JSON check, review | [Text](selected-folders/changed.txt) and [JSON](selected-folders/changed.json) |

The review remained shared. Only the JSON check became newly shared.
Starting from the review, `explain` reported the missing review definition
and traced the JSON check to the [host definition on line 8](../../examples/moonrockz/moon-lander-blood/.mission-control/dictionary/terms.ttl#L8).
The [folder tests](../../folders_tests.blood) also cover duplicate labels,
identical relative paths, cycles, and retention of unfamiliar predicates.

With `--with absent` in place of the host, the JSON comparison exited
with status 1 and empty stdout. Stderr contained
`mission_control: Cannot inspect absent/.mission-control.`

## Other inputs and limits

- In the [Morphir example](../../examples/morphir/README.md), version dispatch and V4 decoding led to the same versioned read. This checks the declared paths only.
- Selecting the [suite dictionary at 0ad8409](https://github.com/moonrockz/mission-control-suite/blob/0ad840922108b9a58d8b631941735fa448f2e38f/.mission-control/dictionary/local.ttl#L8) alongside the consumer located the definition of Assessment in the suite folder.
- Both [Harbor Desk comparisons](../../README.md#try-it-locally) matched the release binary built from `95c0d26` byte for byte in text and JSON.

The CLI ran under macOS `sandbox-exec` with network access and file
writes denied. Digests of the original examples and suite inputs matched
before and after the run. This records local observations. The milestone
owner decides whether they satisfy the product goal.

## Command coverage at this revision

The Mission Control Suite requirements `command-1` through `command-4`
apply to both operations. Source inspection and the CLI exercises above
show **partial coverage** at `101e88b`.

| Operation | CLI observation | Tool registry | UI action |
| --- | --- | --- | --- |
| Compare impact | `compare` returned both paths and identified the shared review. | Missing | Missing |
| Explain dependencies | `explain` traced the review to the host definition and source. | Missing | Missing |

The dispatcher at `101e88b` accepts typed queries, but
the request includes a display format and the handler returns a string.
The CLI help lists both commands. Neither has a versioned contract and
registered handler that a UI can discover and invoke. The read-only CLI
run leaves permission and result parity across interfaces unverified.

See the [later contract and registry checks](command-contracts.md) for
coverage after the handler and CLI were separated.
