---
"@fundusstack/core": patch
---

Types of validated data come from their schema (07 Code style § 7.7 (2)): the actors (`IIdentifiedActor`, `ISystemActor`, `IActorDelegate`), `IEventAudience` and the members of `IEventEnvelope` that the envelope schema checks are `z.infer` of their schemas. The types keep their shape.
