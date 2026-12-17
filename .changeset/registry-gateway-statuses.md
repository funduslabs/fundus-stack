---
"@fundusstack/core": minor
"@fundusstack/pseudonymization": patch
---

The error code registry answers three codes with the status the MCP gateway documents for them, the only API that
returns them: `reidentification_not_approved` with `409` (was `403`), `secret_provider_missing` with `422` (was
`500`) and `oauth_url_forbidden` with `502` (was `400`). A gateway error that keeps its status no longer needs a
status of its own besides its code.
