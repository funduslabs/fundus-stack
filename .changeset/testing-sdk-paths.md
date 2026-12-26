---
"@fundusstack/testing-sdk": minor
---

`@fundusstack/testing-sdk` replaces `@fundusstack/testing`, which is no longer published. It has no root import. Nothing
it exports changed, only where it is imported from:

| Now                                           | From `@fundusstack/testing`                                                   |
| --------------------------------------------- | ----------------------------------------------------------------------------- |
| `@fundusstack/testing-sdk/environment`        | Containers, images, processes and commands, databases, ports and mails        |
| `@fundusstack/testing-sdk/steps`              | `defineResponseSteps`, HTTP exchanges, `interpolate`, `waitUntil`             |
| `@fundusstack/testing-sdk/fakes`              | `startFakePlatform`, `defineFakePlatformSteps`, `startFakeSecretSource`       |
| `@fundusstack/testing-sdk/contract`           | `defineContractSteps`, `defineDatabaseContractSteps`, `checkContractCoverage` |
| `@fundusstack/testing-sdk/coverage`           | The API coverage gate, `findScenarioTagProblems`, `resetCoverage`             |
| `@fundusstack/testing-sdk/contract/*.feature` | `@fundusstack/testing/contract/*.feature`                                     |

`scripts/renamePackages.ts` of the stack repository knows the path of every export.
