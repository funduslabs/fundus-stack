---
"@fundusstack/service-platform": minor
---

Events about the work of operators reach only the internal subscribers of the installation: no tenant subscription,
whatever its event types (also `*` or `platform.*`), no event stream and no notification. They are the events of the
operators' own sign-ins, sessions and authenticator apps, which internal subscribers now receive, every event an
operator caused (also one a product publishes) and the platform's events of tenants (`platform.tenant.*`). The one
exception is `platform.tenant.owner_access_reset`, which the tenant receives as well. Events an operator causes now carry
`actor.type` `operator` instead of `user`. Deliveries to internal subscribers are claimed whatever the state of their
tenant, so the services learn of a suspension at once.
