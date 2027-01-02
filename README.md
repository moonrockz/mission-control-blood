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
run the two comparisons from the repository root. You can also
[explore impact](#explore-impact-in-the-browser) or
[check a policy](#explore-policies-in-the-browser) in the local UI.
On macOS or Linux arm64, Blood 0.0.30 requires Apple Clang 17+ or
upstream Clang 18+.

```sh
mise x github:anomalyco/blood@0.0.30 -- blood run -- impact compare examples/harbor-desk 'First reply time' 'First human reply time'
mise x github:anomalyco/blood@0.0.30 -- blood run -- impact compare examples/harbor-desk Bot 'Human agent'
```

The first run needs Git and network access to fetch
[Moon-Lander Blood 0.18.0](https://github.com/moonrockz/moon-lander-blood/tree/e23ec963c598655e1afb594963ff30d2215f4b3b),
[Rego Blood 0.1.5](https://github.com/moonrockz/rego.blood/releases/tag/v0.1.5)
and the [locked Blood packages](package.lock), including `toml` and `http`.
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

## Explore impact in the browser

From this repository's root, build the release binary and start a local session.

```sh
mise x github:anomalyco/blood@0.0.30 -- blood build --release -o ./mission_control
./mission_control ui
```

Open the **full URL** printed in the terminal. Keep it private. The part
after `#` grants access to the session. Press Ctrl+C to stop the server.
The page uses the files in [web](web/) and the local brand icon, with no
frontend build or external web assets. The session opens in **Knowledge**.
Use **Home** to browse projects and tools, or [change the appearance](#workspace-shell-and-themes)
in **Settings**.

![Harbor Desk impact map showing two paths to the shared pilot review and the source lines behind each step](docs/assets/impact-explorer.png)

1. Select **Review the bot pilot** in the graph or list. The evidence panel
   shows how the report and the Premium promise reach the same review.
2. Choose **Explain dependencies** to trace back to the original definitions.
   Select **First human reply time** to read what starts and stops that clock.
3. Choose **Copy CLI** to repeat the query in a POSIX shell from the repository
   root. **View JSON** shows the same structured result.
4. Switch from **Harbor Desk** to **Moonrockz** or **Morphir** to trace
   dependencies across two folders. **Tool registry** lists all three operations
   with their validation rules, permissions and schemas. Choose **Policies**
   to check the bundled decisions.

To use your own data, select the folders when starting the UI. Enter
exact labels or full IRIs from those folders. For example, to start
with the consumer first, run

```sh
./mission_control ui examples/moonrockz/mission-control-blood --with examples/moonrockz/moon-lander-blood
```

Choose **Explain dependencies** and enter `Review the host upgrade`.
The [Blood server](web.blood) binds to `127.0.0.1` on an available port.
It accepts only the complete, ordered folder selection and policy files
chosen at launch. With no arguments you get three impact examples and a
separate Decisions policy example. Start a new session to change that scope.
Each query rereads the files with your local permissions.
Use a trusted checkout and trusted inputs.

## Workspace shell and themes

- **Home** (`1`) lists projects and registered tools. **Knowledge**
  (`5`) returns to Impact or Policies. Number
  shortcuts leave text fields alone. The top bar arrows revisit projects
  and tools, rerunning the query against the current files.
- Hide the project sidebar or the inspector to give a graph more room.
  **Zen** hides both panels and the navigation strip. Press **Esc** to return.
  On phones, navigation moves to the bottom and the inspector stacks below
  the results.
- The desktop status bar opens **Problems** and **Diagnostics** for the
  current query. A new check replaces the previous findings and output.

### Command palette

Press **Ctrl+K** or **Ctrl+Shift+P** (use **⌘** on macOS), or select the
search icon. Type a project name, tool ID or command. Use **↑** and **↓**
to change the selection, **Enter** to run it and **Esc** to cancel.

| Search | Example | Result |
| --- | --- | --- |
| Commands only | `> policy.check` | Open the policy explorer |
| View | `View: Show List` | Switch an Impact result to list view |
| Preferences | `Preferences: Contrast High` | Enable high contrast |
| Symbols | `@first reply report` | Inspect a term in the current Impact result |
| Documents | `#missing-owner` | Jump to a policy finding by document path or rule |

The `@` and `#` searches use only the latest query result. They do not scan
other projects or read more files.

### Appearance

**Settings → Appearance & Layout** offers the nine MoonBit color schemes,
sidebar labels, code wrapping and separate appearance and contrast controls.
The default Moonrockz scheme follows the system light, dark and contrast
preferences. The monitor, sun or moon in the toolbar cycles through
System, Light and Dark.

![Appearance and Layout in the Moonrockz dark scheme with sidebar previews and nine palette choices](docs/assets/appearance-layout.png)

Preferences use the same browser storage keys as MoonBit. They survive
reloads on the same origin. A new local session usually gets a different
port, so it can start with fresh preferences. The shell keeps navigation
history in memory. See [the shell implementation notes](docs/workspace-shell.md)
for the reference revision and coverage.

## Follow the evidence

Use an exact label or a full IRI. Add `--json` to see the stable identifiers,
workspace-relative source files and one-based lines behind each step.

```sh
mise x github:anomalyco/blood@0.0.30 -- blood build --offline --release -o ./mission_control
./mission_control impact compare examples/harbor-desk 'https://moonrockz.github.io/examples/harbor-desk#Bot' 'Human agent' --json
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
./mission_control impact compare "$host" --with "$app" 'Host failures' 'Successful completion'
./mission_control impact explain "$app" --with "$host" 'Review the host upgrade'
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
order within each folder. For `impact explain` and multi-root comparisons,
each root must supply at least one such file across the two folders.
A single-root `impact compare` still requires both folders with files.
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

## Check policies with Rego

Mission Control Blood evaluates standalone OPA Rego policies against
Markdown knowledge bases using [rego.blood](https://github.com/moonrockz/rego.blood).
Policies export rules through OPA `# METADATA` blocks under `custom.okf.rule`
(with optional `severity` of `error`, `warn` or `info`, optional `overridable`
and optional `budget`). Each `.md` file under the selected roots is projected
into `input.documents` with its `bundle`, `path`, `type`, `id`, `title`,
`status`, `tags`, YAML frontmatter `fields`, Markdown `headings` and `body`.

Try the bundled [decisions example](examples/decisions/decisions.rego):

```sh
./mission_control policy check examples/decisions/kb examples/decisions/decisions.rego
./mission_control policy check examples/decisions/kb examples/decisions/decisions.rego --json
```

The sample folder contains two accepted decisions: one with an `owner` and one
without. `policy check` (or its alias `check`) prints the findings, captures any
`print(...)` diagnostics, and exits with status 1 when any `error` finding is
reported (status 0 when only `warning`/`info` findings or no findings appear).
Pass `--with ROOT` before the policy path to evaluate multiple folders together.

## Explore policies in the browser

Start [the local UI](#explore-impact-in-the-browser) and choose **Policies**
or **Tool registry → Open Check policy**. To open the Decisions example
directly, run this from the repository root with the release binary.

```sh
./mission_control ui examples/decisions/kb --policy examples/decisions/decisions.rego
```

![Policy explorer showing the missing owner, the decision file, the suggested fix and the rule that ran](docs/assets/policy-explorer.png)

1. Open the URL printed in the terminal. The first check runs automatically.
   Of the two decisions, only [0001-missing-owner.md](examples/decisions/kb/0001-missing-owner.md)
   triggers `decision-needs-owner`. The finding includes the rule's hint.
2. Select **Error**, **Warning** or **Info** to narrow the list. **View JSON**
   and **Copy CLI** always cover the full check. The copied command exits
   with status 1 for this example because the policy found an error.
3. To try a repair, copy the example folder and start a session pointing
   at the copy. Add `owner: Core` to the decision's YAML frontmatter in your
   editor, save and choose **Check policy** again. The finding clears.
   The explorer only reads files.

For your own knowledge base, put all folders first and repeat `--policy`
for each trusted file. For example, if you keep decisions and design notes
in separate folders, you could run

```sh
./mission_control ui kb/decisions --with kb/designs --policy rules/owners.rego --policy rules/status.rego
```

Use the policy selector to run one file at a time. The folder button lists
the ordered roots and available files. A session launched with custom
folders and no `--policy` offers instructions for starting a policy session.
Findings and diagnostics come from the policy. Locations can be copied as
text. Missing files or invalid rules clear the report and show the error.

## Discover and call tools

Use `impact compare` to look downstream, `impact explain` to look upstream and
`policy check` to evaluate a Rego policy. The aliases `compare`, `explain` and
`check` also work. List all registered operations or inspect one without opening
a workspace.

```sh
./mission_control tool list
./mission_control impact compare --help
./mission_control policy check --help
./mission_control tool describe policy.check --json
```

For scripts, `tool list --json` returns the [registry](registry.blood).
Each entry includes a stable ID, contract version, CLI path, alias and
access scope. The JSON description adds input, output and error schemas
generated from Blood types. Read `validation` for rules such as selecting
at least one root. All operations are read-only and local to this process.
Each operation names its browser action in `ui_action`. For example,
`policy.check` opens **Check policy** with the selected folders and policy file.

Call a tool by ID to get the same structured JSON as the corresponding
command with `--json`. The first root is the main folder and
each additional root corresponds to a `--with` argument in order.

```sh
./mission_control tool call impact.compare --json-arg '{"roots":["examples/harbor-desk"],"left":"Bot","right":"Human agent"}'
./mission_control tool call impact.explain --json-arg '{"roots":["examples/moonrockz/mission-control-blood","examples/moonrockz/moon-lander-blood"],"start":"Review the host upgrade"}'
./mission_control tool call policy.check --json-arg '{"roots":["examples/decisions/kb"],"policy":"examples/decisions/decisions.rego"}'
```

`tool call policy.check` exits with status 0 and returns the typed
`PolicyReport` JSON even when policy findings are present. If a request,
input, or policy itself fails, the process exits with status 1 and leaves
stdout empty. `tool call` writes a JSON object to stderr with a `message`
and a `code` of `InvalidRequest`, `Input`, `InvalidData`, `UnknownTerm`,
`AmbiguousTerm` or `InvalidPolicy`. Human CLI commands print a readable
diagnostic.

## How a query runs

The [CLI](cli.blood) and [local UI](web.blood) resolve operations through
the same registry. Blood callers can also use the
[typed contracts](contracts.blood) directly.
`dispatch` needs a filesystem and returns a typed reply or a `Problem`.
The [Moon-Lander mediator](https://github.com/moonrockz/moon-lander-blood/tree/e23ec963c598655e1afb594963ff30d2215f4b3b/pkg/moon_lander/mediator)
checks roots and operands before the handler [loads the inputs](inputs.blood)
or [evaluates a Rego policy](policy.blood).
No TOML file or environment setting changes a query.

The handler [compares dependents](impact.blood),
[explains prerequisites](explain.blood) or
[checks Rego policy rules](policy.blood). The CLI chooses [text](render.blood)
or JSON. The [CLI output hook](main.blood) writes the result when
Moon-Lander reports that the command completed. The browser returns
typed impact results and policy reports as JSON through its own HTTP adapter.

The [0.18.0 upgrade checks](kb/evidence/moon-lander-0.18.0.md) (building on the
[0.15.0 checks](kb/evidence/moon-lander-0.15.0.md)) compare the release CLI
and replay browser queries. Only Moon-Lander's core package is required today,
with no host capabilities granted to it.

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
selected folders. The [command checks](kb/evidence/command-contracts.md)
record the original CLI coverage. The [impact](kb/evidence/impact-explorer.md)
and [policy](kb/evidence/policy-explorer.md) explorer checks cover both interfaces.
Reading plans and inspecting saved check results offline remain proposed work.
So does [recovering from a stuck session](kb/requirements/instance-recovery.md), which the suite requires of every implementation.
The suite keeps both plans and their shared milestones together. This repository owns the [implementation evidence](kb/evidence/harbor-desk.md).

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
./mission_control impact compare examples/harbor-desk 'First reply time' 'First human reply time'
./mission_control impact compare examples/harbor-desk Bot 'Human agent' --json
```

Disabling the verdict cache reruns the tests even if only a fixture changed.
CI uses the same release binary for both comparisons. It checks that both
measures reach the pilot review and that only the human agent reaches the
Premium promise. It also lists the registered tools, inspects the explanation
schema and checks a source line returned by `tool call impact.explain`.

The [browser test](tests/explorer.py) launches the local server, runs all three
tools in headless Chrome and replays the copied commands. It also checks
navigation, palette variants, reloads and phone layouts. To run it locally
with Google Chrome, [uv](https://docs.astral.sh/uv/) and the release binary
above, use

```sh
uv run --no-project --with playwright==1.66.1 python tests/explorer.py
```

See [local verification and Blood trade-offs](kb/evidence/harbor-desk.md)
for the tested revision, native build and limitations of this 0.1.0 slice.
