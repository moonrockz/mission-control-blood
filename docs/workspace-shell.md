# Workspace shell in Blood

Blood follows the [MoonBit workspace shell](https://github.com/moonrockz/mission-control/tree/d04fa6015c09c1ad0c9ec2a603dbf6eed97e35a5/apps/web/chrome)
and [theme definitions](https://github.com/moonrockz/mission-control/tree/d04fa6015c09c1ad0c9ec2a603dbf6eed97e35a5/apps/web/theme)
at `d04fa601`. The web assets ship with Blood and run offline. The two
implementations can be built and run independently.

## What stays consistent

| Area | Blood behavior |
| --- | --- |
| Navigation | Home and Knowledge keep MoonBit's shortcuts 1 and 5. Settings stays at the bottom of the strip. |
| Projects | The primary sidebar shows authorized workspaces. Find searches the same projects and registered commands. |
| Workbench | History, Zen, inspector and appearance controls sit in the top bar. Impact and Policies share the Knowledge view. |
| Status | The desktop footer shows connection state, project, problems and diagnostics from the current request. |
| Appearance | Moonrockz is the default. Nine schemes have separate light, dark, high-contrast light and high-contrast dark palettes. |

The [shell](../web/shell.js) builds its destinations from the session
catalog. Both explorers continue to invoke [registered tools](../registry.blood).
A project here means an ordered folder selection from launch. Blood has no
account, agent, delivery or project editing services. Its two inspectors
show impact evidence and policy details. It does not yet offer MoonBit's
custom dock placement or resizable sidebars.

## Maintaining visual consistency

The [theme adapter](../web/theme.js) uses an adapted snapshot of MoonBit's
palette values, foreground contrast adjustment and preference names under
the [upstream license](../web/LICENSE-moonbit.txt). When updating the snapshot,
compare the values in `Palette::of` and `SchemeTokens::of` at the new revision.
Keep the order of the four variants and the storage values stable. Use the
semantic CSS variables in both the [shell](../web/shell.css) and
[explorers](../web/app.css) so that controls follow the user's palette.

The [Chrome checks](../tests/explorer.py) exercise each scheme and variant,
OS preferences, reloads, command search, sidebar visibility, navigation
history, mobile settings and the current query's issues. They also replay
CLI commands from both explorers. Run the [local checks](../README.md#continuous-integration)
and compare the resulting views with the MoonBit reference when changing
the shell. These checks do not run the MoonBit app or assert pixel equality.
