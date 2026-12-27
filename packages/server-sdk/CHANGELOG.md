# @fundusstack/server-sdk

## 0.86.0

### Minor Changes

- 39fb2c2: `createCollectionDocument` takes `total` and writes it into `meta.page.total`. The lists of users, teams and service accounts of the platform count the resources of all pages with `page[total]=true`.

### Patch Changes

- Updated dependencies [39fb2c2]
- Updated dependencies [39fb2c2]
- Updated dependencies [39fb2c2]
  - @fundusstack/platform-sdk@0.86.0

## 0.85.0

### Patch Changes

- @fundusstack/platform-sdk@0.85.0

## 0.84.0

### Minor Changes

- `@fundusstack/server-sdk` replaces ten packages, which are no longer published. It has no root import. Nothing they
  export changed, only where it is imported from:

  | Before                                      | Now                                                    |
  | ------------------------------------------- | ------------------------------------------------------ |
  | `@fundusstack/server`                       | `@fundusstack/server-sdk/http`                         |
  | `@fundusstack/config`                       | `@fundusstack/server-sdk/config`                       |
  | `@fundusstack/events-server`                | `@fundusstack/server-sdk/events`                       |
  | `@fundusstack/events-server`, webhooks only | `@fundusstack/server-sdk/webhooks`                     |
  | `@fundusstack/authz`                        | `@fundusstack/server-sdk/spicedb`                      |
  | `@fundusstack/secrets`                      | `@fundusstack/server-sdk/secrets`                      |
  | `@fundusstack/secrets/secretSource.v1.json` | `@fundusstack/server-sdk/secrets/secretSource.v1.json` |
  | `@fundusstack/mail`                         | `@fundusstack/server-sdk/mail`                         |
  | `@fundusstack/mail/mailService.v1.json`     | `@fundusstack/server-sdk/mail/mailService.v1.json`     |
  | `@fundusstack/mtls`                         | `@fundusstack/server-sdk/mtls`                         |
  | `@fundusstack/static-server`                | `@fundusstack/server-sdk/static`                       |
  | `@fundusstack/approvals`                    | `@fundusstack/server-sdk/approvals`                    |
  | `@fundusstack/pseudonymization`             | `@fundusstack/server-sdk/pseudonymization`             |

  The webhook functions are `createWebhookSecret`, `signWebhook`, `verifyWebhookSignature`, `postWebhook` and
  `isForbiddenAddress`.

- Everything in the repository now has one version: every package, image and chart.
