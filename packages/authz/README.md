# @funduslabs/authz

Authorisation for Fundus services: a `fetch` client for SpiceDB's HTTP API
([ADR G-0013](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0013-code-first-services.md) §5, ADR G-0011 §7). No gRPC.
Every function takes a context with `spiceDb: { url, presharedKey }`.

| Export                              | Purpose                                                                         |
| ----------------------------------- | ------------------------------------------------------------------------------- |
| `checkPermission`                   | One check; `{ allowed, checkedAt }` with the ZedToken                           |
| `checkBulkPermissions`              | Several checks in one call                                                      |
| `lookupResources`, `lookupSubjects` | Ids a subject may reach, subjects that hold a permission                        |
| `readRelationships`                 | Stored relationships matching a filter                                          |
| `writeRelationships`                | Touch, create or delete relationships; returns the ZedToken                     |
| `deleteRelationships`               | Delete by filter                                                                |
| `readSchema`, `writeSchema`         | The schema                                                                      |
| `isSpiceDbInvalidArgument`          | Whether an error is SpiceDB refusing the request (`400`) rather than being down |

`Consistency` is `minimizeLatency` (default), `full` or `atLeastAsFresh`
with a ZedToken. A service's relationship writes of a state change go
through its outbox, not straight through this client. Products do not use
this package: they reach SpiceDB only through the platform's authorisation
API (`/authz/*`), with `platform.authz` of `@fundusstack/platform-sdk`.
