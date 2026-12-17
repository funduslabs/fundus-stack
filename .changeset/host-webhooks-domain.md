---
"@fundusstack/app-platform": patch
---

The webhook list, the page of one subscription with its delivery log and the dialogs that create a webhook and show its secret live in the webhooks domain (`src/modules/webhooks/`) and follow policy 07: one export per file, their texts in the domain's locales, and every request in a TanStack Query hook. Creating a webhook and rotating its secret still keep the secret out of every cache. The permission to manage webhooks and the path of their list are shared constants.
