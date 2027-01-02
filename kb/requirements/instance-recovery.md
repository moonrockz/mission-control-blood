---
type: Implementation intent
title: Recover from a stuck Blood session
owner: Mission Control Blood maintainers
status: proposed
source: https://github.com/moonrockz/mission-control-suite/blob/abb1198/kb/requirements/instance-recovery.md
---

# Recover from a stuck Blood session

**Intent. Nothing on this page is implemented yet.** The suite requires every
Mission Control implementation to [explain why it is stuck and repair only
what is safe](https://github.com/moonrockz/mission-control-suite/blob/abb1198/kb/requirements/instance-recovery.md).
This page says what that means for Blood, read from source at `0f515eb`.

## What can go wrong here

Maya leaves `./mission_control ui` running in one terminal. In another she
pulls the latest changes and rebuilds. She reloads the browser tab. The
page is new, because the [server](../../web.blood) reads `web/` from disk
on every request. The operations behind it are old, because they live in the
process she started last week. Nothing tells her that the two differ.

Three smaller cases have the same cause: a person cannot see which Mission
Control they are using.

- The session ended, but its tab is still open.
- `ui` starts from a folder without `web/index.html`, or its port cannot be opened.
- Two builds both call themselves `0.1.0`. The CLI has no version command.

## What Blood takes on

| Suite requirement | In Blood | When |
| --- | --- | --- |
| `recovery-1` Diagnose without changing anything | A read-only `doctor` operation. It reports the program's version and build, the toolchain it was built with, whether the page files are present and match the program, and whether the selected folders can be read. Service and saved-state checks say *not applicable*. | Proposed |
| `recovery-2` Identify what is running | The session catalog carries the implementation name `blood`, the version and the build. The page carries the build it was made for. | Proposed, for the page and its session |
| `recovery-3` Explain a mismatch where it is met | When the page and the session differ, or the session has ended, the page says so and names the step: stop `ui` with Ctrl+C, then start it again. A failed start names its cause. | Proposed, for the page and its session |
| `recovery-4` Repair only what is safe | Nothing to repair. Blood keeps no service, runtime files or instance state. | When a service outlives its command |
| `recovery-5` Keep instances and authority separate | `doctor` reads only the program, its page files and the folders the person selects. It does not look for or stop other sessions or another implementation's service. | Proposed |

`doctor` is a product operation. Give it a registry entry, a CLI command and
a UI action, as the [command requirements](https://github.com/moonrockz/mission-control-suite/blob/abb1198/kb/requirements/command-contracts.md)
ask. The CLI must work when the page cannot load.

## Keep this true when Blood grows

A change that lets a Blood process continue after its command ends, or that
saves state for it, takes on `recovery-2` to `recovery-5` in full. Decide
these points in that change, before it ships:

- how the service reports its implementation, build and active work;
- how it stops only when idle, in one step;
- which files belong to the service and which belong to the person;
- how it keeps its instance apart from MoonBit and Scala on the same machine.

## Checks

Run the [suite cases](https://github.com/moonrockz/mission-control-suite/blob/abb1198/kb/requirements/instance-recovery-tests.md)
1 and 8 for the CLI. Record cases 2 to 7 as not applicable while no service
outlives its command, and check the session separately:

1. Start `ui`, replace the page files with those of a later build and reload. Expect the page to name both builds and the restart step.
2. End the session and use the open tab. Expect it to say that the session ended.
3. Start `ui` without the page files. Expect the command to name the missing file and exit with 1.
4. Run `doctor` with network access and file writes denied. Expect the same result.

Keep the observed results in [evidence](../evidence/) with the revision and toolchain.
