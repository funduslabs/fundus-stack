---
"@funduslabs/testing": minor
---

Add the contract test suite (ADR G-0011 §12, ADR G-0013 §3.8): Cucumber features in `contract/` (manifest and schema fragment, authentication, data isolation, events, webhooks, health, version and trace context, localization, module boundaries), their steps in `defineContractSteps`, the two-tenant probe steps and `checkContractCoverage`, which fails when an operation that addresses a tenant's resource was never probed from another tenant or an operation that declares events never wrote one to the outbox. `ApiOperation` now carries `security`, `servers` and `events`, and `resetCoverage` also removes the contract records.
