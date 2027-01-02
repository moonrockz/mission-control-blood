---
type: Implementation evidence
title: Compare impact and explain dependencies in a local browser
owner: Mission Control Blood maintainers
revision: 1a548f0f823e538d63b45a8f48aa646d972ca59b
method: Frozen Blood 0.0.30 native tests and a local Chrome 160 session on macOS arm64
evidence_ref: tests/explorer.py
limits: Two local read-only tools. No mutation, remote access or cross-implementation comparison.
---

# Compare impact and explain dependencies in a local browser

The [suite's command requirements](https://github.com/moonrockz/mission-control-suite/blob/b43399a/kb/requirements/command-contracts.md)
apply to both operations below. At `1a548f0`, the [browser](../../web/app.js)
can discover and run both through the [Blood adapter](../../web.blood).
[Launch the explorer](../../README.md#explore-impact-in-the-browser) to repeat the exercise.

| ID and version | CLI | UI action |
| --- | --- | --- |
| `impact.compare` 0.1.0 | `impact compare` | Compare impact |
| `impact.explain` 0.1.0 | `impact explain` | Explain dependencies |

## What matched

The [Blood tests](../../web_tests.blood) compared each UI contract description
with the registry and each successful response with the corresponding
`tool call` output for Harbor Desk, Moonrockz and Morphir. Invalid requests
and unknown terms produced matching structured errors.

The [Chrome test](../../tests/explorer.py) ran three times against the
release build from a clean copy. It inspected both actions, copied CLI
commands and compared their results with the JSON shown in the page.

- For Bot and Human agent, only Human agent reached the Premium promise.
  The panel cited line 11 of [live-chat.ttl](../../examples/harbor-desk/.mission-control/impact/live-chat.ttl#L11).
  Explaining that promise led back to First human reply time.
- The Moonrockz review reached the definition of Successful completion
  on line 8 of the [host dictionary](../../examples/moonrockz/moon-lander-blood/.mission-control/dictionary/terms.ttl#L8).
  The Morphir comparison showed the versioned read at phone width.
- An unknown term cleared the old result. A disposable folder and label
  containing apostrophes survived CLI replay. Markup in the label appeared
  as literal text. The original dictionary bytes were unchanged.

Frozen offline check, dead-code lint and all 32 native tests in both
development and release modes passed. The [workflow](../../.github/workflows/ci.yml)
also includes the browser exercise.

## Session scope and limits

The adapter accepts complete root selections authorized at startup.
In-process HTTP tests rejected missing and incorrect credentials,
unexpected host and origin values, and requests outside the selection.
Reordering or omitting a selected folder failed the scope check.

The host uses Blood's HTTP package and its [declared capabilities](../../package.blood).
Only the `ui` branch starts a listener. The page requires the repository's
local web assets. The graph combines nodes by IRI and edges by endpoint
pair. For individual declarations and paths, inspect the evidence and JSON.
Each request reads the current files. Repeating a query after an edit can
change the result.

These observations cover local reads in Blood. They leave write authorization,
other browsers and agreement with MoonBit or Scala unverified.
