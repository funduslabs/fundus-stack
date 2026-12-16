---
"@fundusstack/service-platform": minor
---

The first start creates the tenant of a self-hosted installation from a new section `platform.setup`.

- `platform.setup` (`address`, `organisation`, `ownerEmail`): the first start creates the one tenant with its built-in roles and invites its owner by mail, enables every installed product for it, and needs no operator and no API call. Migration 0027 marks that tenant (`tenancy_tenant.from_setup`); later starts change only this one.
- `address` is applied at every start. A new address ends the tenant's sessions (reason `tenant_address_changed`), service account access tokens and OAuth grants; `platform.tenant.updated` reports `changed: ["host"]`. `organisation` and `ownerEmail` are ignored after the first start.
- New server command in the image: `node .output/commands/index.mjs send-owner-invitation` sends the owner invitation again.
- The Helm chart takes `config.platform.setup` and serves its address on the Ingress; the evaluation install and the Compose setup use it instead of an operator.
