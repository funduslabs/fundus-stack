---
"@fundusstack/testing": minor
---

Breaking: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>` (`IFakePlatform`, `IExchangeWorld`, `IHttpExchange`, `IReceivedResponse`, `ICoverageGate`, …); the arguments of a function are `I<Function>Args`, and arguments several functions share have names of their own (`ApiCoverageInput` → `IApiCoverageSettings`, `ApiCallInput` → `IRecordedCall`, `ContractStepsInput` → `IContractSteps`, `ContainerImageInput` → `IContainerImage`, …); type parameters are `TValue`; the constants are `CONTAINER_IMAGES`, `PLATFORM_PERMISSIONS` and `FAKE_PLATFORM_ERROR_HEADER`. The boolean names and the `readonly` of the mutable fixture state follow separately.
