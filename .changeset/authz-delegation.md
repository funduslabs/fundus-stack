---
"@fundusstack/authz": minor
---

The base schema starts with `use expiration` and holds the `delegation` of policy § 9.7 (2) (`FUN-218`): a user's
`delegator`, the service account of a service as `delegate` (`with expiration`), the service accounts it may call as
`receiver`, and its `tenant`. `act` holds for the delegate until the delegation expires and while it is a member of the
tenant, `delegator_active` while the user is a member, `reach` for each receiver. A `Relationship` may carry
`expiresAt` (RFC 3339), which `writeRelationships` sends as SpiceDB's `optionalExpiresAt`; `StoredRelationship` is now
the same type.
