---
"@fundusstack/manifest": minor
---

A manifest with a member of the earlier format is refused: `manifestVersion`, `id`, `eventPrefix`, `commands`,
`apiRoutes`, a permission's `label` and a notification's `fields` and `link` are unknown members now. `withCurrentNames`
and the types `ManifestCommand` and `ManifestApiRoute` are removed. `version`, `module`, `navigation` and `slots` are
still accepted until the module configuration replaces them, and `events` until products send
`<slug>.<resource>.<event>` types; a notification may name one of the listed events instead.
