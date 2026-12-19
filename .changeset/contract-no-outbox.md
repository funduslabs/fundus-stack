---
"@fundusstack/testing": minor
---

The contract steps no longer read the outbox, so the service tests touch no data store. The `outbox` option of
`defineContractSteps` is gone, with the `IContractOutbox` type and the hooks that read after every step which
events the outbox received. `checkContractCoverage` checks only the two-tenant probes now: its result has no
`operationsWithEvents` and `operationsWithoutEvents` any more. That a scenario shows each declared event is checked
from the feature files by `findScenarioTagProblems`, which wants a scenario tagged `@event:<type>`. Remove the
`outbox` option from the contract options of a service.
