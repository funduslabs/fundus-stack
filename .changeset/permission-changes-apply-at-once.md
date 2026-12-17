---
"@fundusstack/service-platform": patch
---

A permission change now applies to the next request, also while the outbox dispatcher is busy. Before, a dispatcher
that had claimed the change's relationship messages in a batch could hold them past the request's two-second wait, so
for example accepting an invitation answered `201` and the new user's next request got `403`, and a role taken away
still worked for a while. Every request that writes relationships and applies them before it answers now reserves them
in its transaction and writes them itself: accepting an invitation, users, teams and their members, roles,
assignments of roles and permissions, service accounts, customer services and enabling or disabling a product, as
well as the operator and product syncs at start.
