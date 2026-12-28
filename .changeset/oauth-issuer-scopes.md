---
"@fundusstack/server-sdk": patch
---

`discoverOAuthTarget` with a configured `issuer` takes the `scopes_supported` of the resource's metadata when the challenge names no `scope` and the metadata names that issuer, so a target such as Slack's MCP server gets the scopes it requires. Missing or unreadable metadata still gives a target without scopes.
