# Mission Control in Blood

<p align="center">
  <a href="docs/assets/brand/README.md">
    <img src="docs/assets/brand/mission-control-blood-badge.png" width="360" alt="Mission Control Blood — the pink Moonrockz bunny at a flight console bearing a crimson drop" />
  </a>
</p>

**Which decisions would change if a bot counted as a person?**

In the fictional Harbor Desk chat, a bot answered Jo in eight seconds.
Sam answered after seven minutes. The first reply report looked fast,
but Premium promised a reply from a person within five minutes.

Mission Control follows the dependencies that connect those two measures
to the report, the promise and the decision to continue the bot pilot.
[Read Jo’s story and see where the inputs came from](examples/harbor-desk/README.md).

## Try it locally

With [mise](https://mise.jdx.dev/) and a native build toolchain installed,
run the two comparisons from the repository root. On macOS or Linux
arm64, Blood 0.0.30 requires Apple Clang 17+ or upstream Clang 18+.

```sh
mise x github:anomalyco/blood@0.0.30 -- blood run -- compare examples/harbor-desk 'First reply time' 'First human reply time'
mise x github:anomalyco/blood@0.0.30 -- blood run -- compare examples/harbor-desk Bot 'Human agent'
```

The first run needs Git and network access to fetch
[Moon-Lander Blood 0.8.0](https://github.com/moonrockz/moon-lander-blood/tree/0780df22490c86b9d44b137c521d3ef2eaca6264)
and its `toml` dependency.
Mise also downloads [Blood](https://github.com/anomalyco/blood) if needed.
If Blood 0.0.30 is on your path, start each command at `blood run`.
No sibling checkout or running service is required. Once built, the CLI
runs offline.

The first comparison shows why both teams care about the pilot.

```text
First reply time
   -> First reply report
   -> First reply report -> Review the bot pilot  [shared]

First human reply time
   -> A person replies within five minutes on Premium
   -> A person replies within five minutes on Premium -> Review the bot pilot  [shared]
```

In the second comparison, look for the Premium promise. Only **Human agent**
reaches it. Both senders reach the report and the pilot review. Each arrow
points from a prerequisite to something that depends on it. A `[shared]`
marker applies to the last item on the line.

The times come from the story. The CLI traces declared links. It cannot
time a chat, check a real service promise or predict how a pilot will go.

## Follow the evidence

Use an exact label or a full IRI. Add `--json` to see the stable identifiers,
workspace-relative source files and one-based lines behind each step.

```sh
blood build --offline --release -o ./mission_control
./mission_control compare examples/harbor-desk 'https://moonrockz.github.io/examples/harbor-desk#Bot' 'Human agent' --json
```

The JSON array contains one report per starting term, in argument order.
Each effect has a path from the root and a flag indicating whether the
other root also reaches its endpoint. The CLI reports one shortest path
per dependent. Ties follow file and declaration order. Cycles terminate.
A missing path leaves the relationship unknown outside the supplied data.

**Try changing one assumption.** Copy `examples/harbor-desk` to a scratch
directory, including its hidden `.mission-control` folder. In
[the impact file](examples/harbor-desk/.mission-control/impact/live-chat.ttl#L11),
change the promise’s prerequisite from `hd:firstHumanReplyTime` to
`hd:firstReplyTime`. Repeat the sender comparison on the copy. The bot
now reaches the promise too. This is a hypothetical policy change.

## Compare folders and explain a decision

Which checks should we rerun if we update Moon-Lander Blood? Use the
release binary built above to read the library and consumer side by side.

```sh
host=examples/moonrockz/moon-lander-blood
app=examples/moonrockz/mission-control-blood
./mission_control compare "$host" --with "$app" 'Host failures' 'Successful completion'
./mission_control explain "$app" --with "$host" 'Review the host upgrade'
```

**Compare** follows each starting term to its dependents. Host failures
lead to the diagnostic check. Successful completion leads to the JSON
check. Both checks reach the upgrade review. Each row cites the final
edge in its path. With multiple roots, each JSON step includes the input
`root` alongside its relative `source` and `line`.

**Explain** walks from the review back through the checks to their
prerequisites. It shows the definition, full IRI and source location
for each term and calls out missing definitions. Add `--json` for one
entry per reachable term, starting with the requested term. Each entry
lists `definitions`, direct `dependencies` and other `annotations`. An
empty definitions list means the selected inputs supply none.

[Change one link in the Moonrockz example](examples/moonrockz/README.md#change-one-assumption)
or [try a Morphir reader](examples/morphir/README.md). These examples model
real code with explicit declarations. Compatibility still needs a test.

## Use your own inputs

Repeat `--with ROOT` before the terms to include another checkout. The CLI
reads only the selected roots, in argument order. In each root it reads
regular UTF-8 `.ttl` files directly inside
`.mission-control/dictionary` and then `.mission-control/impact`, in filename
order within each folder. For `explain` and multi-root comparisons,
each root must supply at least one such file across the two folders.
A single-root `compare` still requires both folders with files.
The CLI skips symlinked files and rejects symlinks for the
`.mission-control`, `dictionary` and `impact` directories.
Use the [dictionary](examples/harbor-desk/.mission-control/dictionary/terms.ttl)
and [dependencies](examples/harbor-desk/.mission-control/impact/live-chat.ttl)
as templates.

- Full IRIs identify terms. Labels support display and lookup. If multiple
  terms have the same label, use the IRI. The last label read for a term wins.
- Only `https://moonrockz.github.io/mission-control#depends-on` adds a link.
  SKOS preferred labels and RDFS labels name resources. SKOS definitions
  supply explanatory text. The JSON explanation keeps other predicates
  and their values without following them as dependencies.
- The [reader](reader.blood) handles a small Turtle subset with file-local
  `@prefix` declarations, simple prefixed names, absolute IRIs, `a`, comments,
  comma and semicolon lists, and single-line double-quoted strings with
  optional language tags. It has no general RDF validation, inference,
  escaped strings, blank nodes, collections or typed literals.

## How a query runs

The [CLI](main.blood) uses [Moon-Lander’s host](https://github.com/moonrockz/moon-lander-blood/tree/0780df22490c86b9d44b137c521d3ef2eaca6264/pkg/moon_lander/hosting)
to prepare the selected roots, a typed `Compare` or `Explain` request and the output
format from the arguments alone. No TOML file or environment setting
changes a query.

The [mediator](https://github.com/moonrockz/moon-lander-blood/tree/0780df22490c86b9d44b137c521d3ef2eaca6264/pkg/moon_lander/mediator)
runs validation before the handler opens any root. It rejects blank
operands and reserves `--json` for the final flag position. For example,
`compare missing Bot --json` reports the misplaced flag before trying to
open `missing`.

Mission Control [loads the roots](inputs.blood), then [compares dependents](impact.blood)
or [explains prerequisites](explain.blood). The host's output hook writes the complete text or JSON
on successful completion. A rejected request or failed query exits
with status 1 and writes a diagnostic to stderr, leaving stdout empty.

## Roadmaps

Mission Control is the suite’s knowledge, planning and decision layer.
In Harbor Desk, the definition of a human reply explains why the Premium
promise and the first reply report depend on different measures.

The [Mission Control product roadmap](https://github.com/moonrockz/mission-control-suite/blob/main/kb/mission-control-roadmap.md)
follows maintainers across Moonrockz, Morphir and Eleven19. The
[Blood roadmap](https://github.com/moonrockz/mission-control-suite/blob/main/kb/blood-roadmap.md)
starts with a question about our own dependency. If we update
[Moon-Lander](package.blood), which CLI checks should we rerun?

The [first implementation](kb/evidence/selected-folders.md) compares
selected folders. Reading plans and inspecting saved check results offline
remain proposed work. The suite keeps both plans and their shared
milestones together. This repository owns the [implementation evidence](kb/evidence/harbor-desk.md).

## Continuous integration

[Blood CI](.github/workflows/ci.yml) runs on pull requests and pushes to
`main`. You can also start it from the Actions tab. The Ubuntu job reads
the Blood version from [package.blood](package.blood) and verifies that
fetching dependencies leaves [package.lock](package.lock) unchanged.

To run the same checks locally with Blood on your path, start at the
repository root.

```sh
blood pkg fetch
git diff --exit-code HEAD -- package.lock
blood --frozen check --offline
blood --frozen lint --offline --dead
BLOOD_NO_VERDICT_CACHE=1 blood --frozen test --offline --engine native
BLOOD_NO_VERDICT_CACHE=1 blood --frozen test --offline --engine native --release
blood --frozen build --offline --release -o ./mission_control
./mission_control compare examples/harbor-desk 'First reply time' 'First human reply time'
./mission_control compare examples/harbor-desk Bot 'Human agent' --json
```

Disabling the verdict cache reruns the tests even if only a fixture changed.
CI uses the same release binary for both comparisons. It checks that both
measures reach the pilot review and that only the human agent reaches the
Premium promise.

See [local verification and Blood trade-offs](kb/evidence/harbor-desk.md)
for the tested revision, native build and limitations of this 0.1.0 slice.
