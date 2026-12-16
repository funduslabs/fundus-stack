---
"@fundusstack/manifest": minor
---

The manifest has only its target members now: `version`, `module`, `navigation`, `slots` and `events` are refused like
every unknown member, and a notification's `event` must be `<slug>.<resource>.<event>`. The types
`ManifestNavigationEntry`, `ManifestSlotOffer` and `ManifestSlotFill` are removed. The events, webhooks and MCP tools of a
service are declared in its OpenAPI documents, not in the manifest.
