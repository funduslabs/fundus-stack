---
"@fundusstack/events-server": minor
---

Breaking: `defineOutbox`, `createOutboxDispatcher` and `outboxTableSql` return an `IResult` with `invalid_config` for
an invalid table name or targets instead of throwing; `Outbox.enqueueEvent` returns an `IResult` with
`invalid_request` for an event of another tenant. `EventTarget`, `RelationshipTarget` and `OutboxHandling.process`
return a `Promise` of an `IResult`: a failed result, or a rejection, makes the outbox retry. `postWebhook` returns the
status or the error as an `IResult`.
