---
"@fundusstack/platform-sdk": minor
---

`@fundusstack/platform-sdk` replaces the packages `core`, `api-client`, `manifest` and `tsconfig`, which are no longer
published. Nothing they export changed, only where it is imported from:

| Before                                     | Now                                               |
| ------------------------------------------ | ------------------------------------------------- |
| `@fundusstack/core`                        | `@fundusstack/platform-sdk/core`                  |
| `@fundusstack/api-client`                  | `@fundusstack/platform-sdk/api`                   |
| `@fundusstack/manifest`                    | `@fundusstack/platform-sdk/manifest`              |
| `@fundusstack/secrets/reference`           | `@fundusstack/platform-sdk/secrets`               |
| `@fundusstack/tsconfig/base.json`          | `@fundusstack/platform-sdk/tsconfig/base.json`    |
| `@fundusstack/tsconfig/library.json`       | `@fundusstack/platform-sdk/tsconfig/library.json` |
| `@fundusstack/tsconfig/react-library.json` | `@fundusstack/platform-sdk/tsconfig/react.json`   |
| `@fundusstack/tsconfig/app.json`           | `@fundusstack/platform-sdk/tsconfig/react.json`   |

`parseSecretUri`, `formatSecretUri`, `isSecretName`, `isSecretPath` and `ISecretUri` are no longer exported by the package
for secrets itself. `scripts/renamePackages.ts` of the stack repository changes the imports of a repository.
