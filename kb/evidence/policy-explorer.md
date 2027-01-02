---
type: Implementation evidence
title: Check a Markdown decision from the browser and CLI
owner: Mission Control Blood maintainers
revision: 33d5e9f26c4286db5ab061db14af7b322c457ee6
method: Frozen Blood 0.0.30 native tests and Chrome 160 on macOS arm64
evidence_ref: tests/explorer.py
limits: Local reads of selected Markdown folders and standalone Rego files. No editing or saved reports.
---

# Check a Markdown decision from the browser and CLI

At `33d5e9f`, **Check policy** and `policy check` use the
[registered](../../registry.blood) `policy.check` 0.1.0 contract and the same
[Blood handler](../../policy.blood). This extends the
[impact explorer checks](impact-explorer.md) to the third product operation
under the [suite command requirements](https://github.com/moonrockz/mission-control-suite/blob/b43399a/kb/requirements/command-contracts.md).
[Run the example](../../README.md#explore-policies-in-the-browser) to repeat it.

## What matched

- The [HTTP tests](../../web_tests.blood) compared the bundled report with
  `tool call` output byte for byte. Malformed requests, invalid Rego and
  missing policy files returned the same structured problems.
- The [Chrome test](../../tests/explorer.py) opened the registry action and
  replayed **Copy CLI** against the release binary. The JSON matched the full
  report even while a severity filter hid the missing-owner finding.
  The CLI returned 1 for the error finding. The HTTP request succeeded.
- A second session used two temporary folders and two policies. Adding an
  owner in the second folder and rerunning cleared the error. Switching
  policies reported a warning at line 1 in the first folder, an informational
  finding and a print diagnostic. The copied commands exited 0. Markup
  in a message appeared as text. Breaking and removing the selected policy
  hid the old report, and selecting the other policy restored a valid result.

Frozen offline check and dead-code lint passed. All 38 native tests passed
in both development and release builds. The release CLI passed the Harbor
Desk and registry checks from the [workflow](../../.github/workflows/ci.yml).

## Scope and limits

The server rejected unselected policy paths, alternate path spellings,
reordered or incomplete root selections and a policy paired with another
example's folders. The scope check compares launch arguments. It does
not pin file contents. Each run reads the current files with the local
user's permissions. Use trusted inputs.

This exercise covers live checks in Blood and Chrome. It leaves stored
results, other browsers and cross-implementation agreement unverified.
