---
"@fundusstack/service-platform": minor
---

`service-platform` translates the resources of a customer service (`x-invoices/invoice:42`) in evaluations, lists and relationship reads, writes and deletes, so the service never sees the internal form. The account of a customer service writes, reads and deletes only below its own slug and in its own organization; the platform writes the `tenant` links of the objects itself (writing one is `400`, and deletes and lists leave them out). Object types in the authorisation API may now contain a hyphen. Deleting a customer service also deletes the relationships of its resources.
