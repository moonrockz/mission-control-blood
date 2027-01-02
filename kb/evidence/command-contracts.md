---
type: Implementation evidence
title: Discover and call the Blood impact tools
owner: Mission Control Blood maintainers
revision: 921b5814beff65f68a805c4ca43246e6d4a7e077
method: Clean staged tree, Blood 0.0.30 native tests and sandboxed release CLI on macOS arm64
evidence_ref: contracts_tests.blood
limits: Local read-only calls. No UI, writes, remote adapter or comparison with another implementation.
---

# Discover and call the Blood impact tools

At `921b581`, Blood implements two read-only contracts at version `0.1.0`.
The IDs and versions below describe Blood. Agreement with another
implementation remains unverified. The checks follow Mission Control
Suite's command requirements at `75d5ac5`.

| Registered ID | CLI path | Alias | UI action |
| --- | --- | --- | --- |
| `impact.compare` | `impact compare` | `compare` | Unavailable |
| `impact.explain` | `impact explain` | `explain` | Unavailable |

## What a caller can verify

Run the [discovery and call examples](../../README.md#discover-and-call-tools)
from the repository root. The [contract tests](../../contracts_tests.blood)
exercise the following paths.

- **Shared contract (`command-1`).** A second Blood namespace inspected
  the contract and ran a typed comparison with only a filesystem. Both
  the qualified CLI and the alias returned the same JSON as the typed
  result and the call by ID. Only Human agent reached the Premium promise.
  The explanation preserved the host definition and source across roots.
- **Registration (`command-2`).** An empty in-memory filesystem sufficed
  to list and describe both tools. Tests checked the handler inventory,
  IDs, aliases, descriptions and schemas. In temporary copies, removing
  a registration, duplicating an ID and changing a CLI path each caused a
  test failure.
- **Interface parity (`command-3`).** Coverage is partial. The registry
  reports `ui_action: null` for both operations. No UI discovery, execution
  or error comparison has taken place.
- **Authority (`command-4`).** The local caller chooses roots using its own
  filesystem permissions. The release CLI ran under macOS `sandbox-exec`
  with network access and file writes denied. The sandbox was part of the
  test environment. Registration adds no external access. Write permission
  checks and confirmation behavior remain untested.

## Local verification

Frozen offline check and dead-code lint passed. All 29 native tests passed
in development and release modes with the verdict cache disabled. Both
[CI smoke checks](../../.github/workflows/ci.yml) ran locally against the
release binary.

Four comparisons and three explanations across Harbor Desk, Moonrockz and
Morphir matched the pre-refactor binary at `0016cba` byte for byte in
text and JSON. Python's `jsonschema` Draft 2020-12 validator accepted the
generated schemas and the sample requests, replies and errors. Empty roots,
unexpected fields, missing folders and unknown terms produced structured
errors on stderr with exit code 1 and empty stdout.

See the [impact explorer checks](impact-explorer.md) for later UI coverage.
