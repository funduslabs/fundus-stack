---
"@fundusstack/service-platform": minor
---

Two server commands give a locked-out owner or operator their access back, with server access only:
`reset-owner-access <email> [<tenant slug>]` deletes the authenticator apps and recovery codes of the owner and ends
their sessions, or invites the address as a new owner when no user has it (the tenant of `setup` without a slug), and
emits `platform.tenant.owner_access_reset`; `reset-operator-access <email>` does the same for an operator of
`operators` and emits the new event type `platform.operator.access_reset`. Both refuse an address that is no owner or
no configured operator, print no secret and can run again. Resetting the owner of an address that has an open owner
invitation, also through `POST /tenants/{id}/reset-owner-access`, now sends that invitation again with a new link
instead of creating a second one.
