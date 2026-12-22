---
"@fundusstack/module-sdk": patch
---

The `FundusError` of a refused request keeps the `meta` of every error object in `details.errors`, e.g. the consumers that block a deletion.
