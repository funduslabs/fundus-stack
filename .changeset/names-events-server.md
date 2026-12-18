---
"@fundusstack/events-server": minor
"@fundusstack/service-platform": patch
---

Breaking for `@fundusstack/events-server`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>`; the arguments of a function are `I<Function>Args` (`OutboxInput` → `IDefineOutboxArgs`, `OutboxDispatcherInput` → `ICreateOutboxDispatcherArgs`, `PollingWorkerInput` → `IStartPollingWorkerArgs`, `WebhookSignatureInput` → `ISignWebhookArgs`, `WebhookVerificationInput` → `IVerifyWebhookSignatureArgs`, …); `EventTarget` and `OutboxExecute` are interfaces with a call signature. `QueuedRelationshipsOutcome.applied` is `isApplied`. The platform follows the renames.
