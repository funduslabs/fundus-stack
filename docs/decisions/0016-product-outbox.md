# 0016: The product outbox in @funduslabs/events-server

- Status: accepted
- Date: 2026-12-02
- Builds on: [G-0011](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0011-reference-architecture.md) §7.4.2, §7.4.9–10, §8.2–8.3; [G-0012](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0012-platform-api-and-access-model.md) §5.3

## Context

Every state change writes its `FundusEvent` and its SpiceDB relationship
changes into an outbox in the same transaction. Only `service-platform` had
an outbox. Products need the same one, on their own database: each product
owns its data access and there is no shared database package
(G-0011 §7.4.2). Products deliver events to the platform with `POST
/events` and their product credential, and relationship changes through the
platform's authorisation API.

## Decision

1. **The outbox lives in `@funduslabs/events-server`**: `defineOutbox` (write
   inside the caller's transaction), `createOutboxDispatcher` (claim,
   deliver, retry, dead letter, retention) and delivery targets for the
   platform's event intake, its authorisation API and Standard Webhooks.
   `service-platform` uses the same code.
2. **The table is SQL each product copies into its migrations**
   (`outboxTableSql`), not a shared Drizzle definition. The product owns
   the table, its row-level security (tenant isolation plus a policy for the
   dispatcher's transactions), grants and driver. The package never
   connects: it hands `{ text, values }` statements to the product's
   `execute`. The table name is restricted to a plain `<schema>.<table>`.
3. **One message per event target.** Each target (the platform, each
   subscriber in `fundus.config.yaml`) is delivered and retried on its own.
4. **Claims are fenced.** A claim takes a lease and raises `attempts`.
   Right before each delivery the replica confirms that its claim is the
   latest and its lease still runs, and extends it; otherwise it does not
   deliver. Outcomes are recorded only for the latest claim of a still
   pending message.
5. **Relationship changes of a tenant are serialised** in queue order
   (`position`, an identity column): a younger change waits while an older
   one is pending, even in backoff, so a retried grant never overtakes a
   later revoke. Queuing a relationship change takes a per-tenant
   transaction lock, so queue order is commit order.
   `applyQueuedRelationships` reports whether the caller's own changes
   (by message id) were applied, so callers can treat an unapplied revoke
   as an error.
6. **Tenant binding.** Every message carries the transaction's tenant; an
   event of another tenant is refused when queued and when delivered;
   platform targets use the credential of the message's tenant and check it.

## Consequences

- Products get the outbox by adding the table and wiring targets; the
  delivery rules are the same everywhere.
- The table shape is a contract between the package and every product:
  changing it needs a migration in each product and a changeset.
- A relationship change that keeps failing holds back its tenant's later
  relationship changes until it is `dead` (events are not affected).
- Transactions that queue relationship changes of one tenant wait for each
  other from that point until they commit.
- A delivery that outlasts its lease can still overlap with the next
  replica's delivery of the same message. The lease is confirmed right
  before sending and must exceed the targets' timeouts; strict exclusion
  would need the receiver to order changes itself.
- Delivery stays at least once. Webhook subscribers deduplicate by
  `webhook-id`; relationship updates should use `touch`.

## Alternatives considered

- **Shared Drizzle table definitions:** ties products to Drizzle and to a
  shared schema module, against G-0011 §7.4.2.
- **A storage adapter each product implements:** every product would
  re-implement claiming with leases and `SKIP LOCKED`, the part that is
  easiest to get wrong.
- **One message per event, fanned out on delivery:** a failing subscriber
  would re-send to the platform and could take the platform delivery to
  `dead` with it.
