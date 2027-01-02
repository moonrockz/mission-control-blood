# Which checks matter for a Moon-Lander upgrade?

The two folders describe the host library and its consumer at specific
revisions. They are small, locally authored knowledge bundles. You can
move them into separate checkouts. The CLI reads the declarations without
inspecting source code, installing a candidate dependency or running a build.

## Compare the two contracts

From the repository root, after [building the CLI](../../README.md#follow-the-evidence), run

```sh
host=examples/moonrockz/moon-lander-blood
app=examples/moonrockz/mission-control-blood
./mission_control impact compare "$host" --with "$app" 'Host failures' 'Successful completion'
./mission_control impact explain "$app" --with "$host" 'Review the host upgrade'
```

A change to failure reporting calls for the diagnostic check. A change
to the completion reason calls for the JSON output check. Both lead to
the upgrade review. The review has a label alone, so the explanation
reports its missing definition. Follow the JSON check to
[successful completion](moon-lander-blood/.mission-control/dictionary/terms.ttl#L8)
in the host folder. A completed command can still encounter a shutdown error.

Append `--json` to either command for the exact IRIs and source locations.
Leaving out the host in `impact explain` keeps the declared dependencies, but
their definitions are unavailable.

## Change one assumption

Use a disposable copy of the consumer to ask what would happen if the JSON
check also depended on failure reporting. Keep the same host folder.

```sh
trial=$(mktemp -d)
cp -R "$app/.mission-control" "$trial/"
printf '%s\n' 'local:json mc:depends-on host:failures .' >> "$trial/.mission-control/impact/checks.ttl"
./mission_control impact compare "$host" --with "$trial" 'Host failures' 'Successful completion'
```

Only the JSON check becomes newly shared. The diagnostic check stays
specific to failures. No compatibility result follows from either graph.

## Check a real upgrade

The declarations below preserve the original 0.8.0 exercise. When this
consumer moved to 0.15.0, the two paths suggested checking diagnostics on
failure and JSON on completion. The [upgrade record](../../kb/evidence/moon-lander-0.15.0.md)
gives the exact builds tested and the observations for both paths.

## Sources and interpretation

- The [host dictionary](moon-lander-blood/.mission-control/dictionary/terms.ttl) summarizes [Moon-Lander Blood 0.8.0](https://github.com/moonrockz/moon-lander-blood/blob/0780df22490c86b9d44b137c521d3ef2eaca6264/pkg/moon_lander/hosting/hosting.blood#L162-L190).
- The [consumer dictionary](mission-control-blood/.mission-control/dictionary/terms.ttl) describes the [output hook and error handling](https://github.com/moonrockz/mission-control-blood/blob/95c0d26a325d8db2315b579c6203032fcba71ecc/main.blood#L88-L121) at the start of this exercise.
- The [dependency choices](mission-control-blood/.mission-control/impact/checks.ttl) model the [suite's upgrade experiment](https://github.com/moonrockz/mission-control-suite/blob/0ad840922108b9a58d8b631941735fa448f2e38f/kb/blood-roadmap.md#first-experiment). The IRIs identify concepts in this example. The check selection is intentionally limited to the two paths under discussion.
