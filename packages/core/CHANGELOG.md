# @funduslabs/core

## 0.1.1

### Patch Changes

- 3538908: The README lists every export of the package, its types included.

## 0.1.0

### Minor Changes

- e1678dc: `Actor.type` gains `product` and `operator`, and `FundusEvent` gains the optional `audience` (`EventAudience`), so events products deliver to the platform keep their actor and realtime audience.
- d9f1fe2: `Actor` gains the optional `pseudonymous` marker: `true` when the actor's id is a pseudonym (`psn_…`), not a user id (ADR 0015).
- 4b209a6: `Actor.type` gains `service_account`, so events can name the service account that caused them.
