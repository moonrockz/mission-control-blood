# What could affect a versioned Morphir reader?

From the repository root, use the [built CLI](../../README.md#follow-the-evidence)
to combine a specification dictionary with a reader's declared dependencies.

```sh
./mission_control impact compare examples/morphir/spec --with examples/morphir/moonbit 'IR format version' 'V4 JSON profile'
./mission_control impact explain examples/morphir/moonbit --with examples/morphir/spec 'Read a versioned V4 file in MoonBit'
```

A format version change points to decoder selection. A JSON representation
change points to the V4 decoder. Both paths reach the versioned read.
To investigate either change, a maintainer would still need to test
actual files with the relevant reader revision.

The [dictionary](spec/.mission-control/dictionary/terms.ttl) summarizes the
[format version contract](https://github.com/finos/morphir/blob/46052e365108b26bc2209d7f023113b7dc9f5a36/docs/spec/ir/format-version.md)
and [V4 JSON profile](https://github.com/finos/morphir/blob/46052e365108b26bc2209d7f023113b7dc9f5a36/docs/spec/ir/schemas/v4/json-profile.md).
The [links](moonbit/.mission-control/impact/reader.ttl) model the
[MoonBit reader's dispatch](https://github.com/finos/morphir-moonbit/blob/661e770e7af0d40b0f7cb44909e3d18e6c11b7cf/pkgs/morphir-ir/versioned/json/json.mbt#L1-L17).
These are Moonrockz example declarations. They make no conformance claim.
