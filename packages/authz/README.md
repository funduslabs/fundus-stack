# @funduslabs/authz

Authorisation for Fundus services: a `fetch` client for SpiceDB's HTTP API
([ADR G-0013](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0013-code-first-services.md) §5, ADR G-0011 §7). No gRPC.
Every function takes a context with `spiceDb: { url, presharedKey }`.

| Export                              | Purpose                                                                           |
| ----------------------------------- | --------------------------------------------------------------------------------- |
| `checkPermission`                   | One check; `{ allowed, checkedAt }` with the ZedToken                             |
| `checkBulkPermissions`              | Several checks in one call                                                        |
| `lookupResources`, `lookupSubjects` | Ids a subject may reach, subjects that hold a permission                          |
| `readRelationships`                 | Stored relationships matching a filter                                            |
| `writeRelationships`                | Touch, create or delete relationships; returns the ZedToken                       |
| `deleteRelationships`               | Delete by filter                                                                  |
| `readSchema`, `writeSchema`         | The schema                                                                        |
| `isSpiceDbInvalidArgument`          | Whether an error is SpiceDB refusing the request (`400`) rather than being down   |
| `composeSchema`                     | The platform's base schema with the catalogue's permissions and product fragments |
| `schemaFragmentProblemOf`           | Why a product's schema fragment breaks ADR G-0011 §7.4.6, or `undefined`          |

`Consistency` is `minimizeLatency` (default), `full` or `atLeastAsFresh`
with a ZedToken. A service's relationship writes of a state change go
through its outbox, not straight through this client. Products do not use
this package: they reach SpiceDB only through the platform's authorisation
API (`/authz/*`), with `platform.authz` of `@funduslabs/platform-sdk`.

## Schema composition

The platform owns the base schema (`tenant`, `role`, `user`,
`service_account`, `team`, `product`; ADR G-0011 §7.2, ADR G-0012 §6.6).
`composeSchema({ permissions, products })` writes one `tenant` permission
per catalogue permission (`platform.manage_users` becomes
`platform_manage_users`), held by owners, direct assignees and the
assignees of roles that contain it; a product's permissions also need the
tenant's license (`licensed_<namespace>->principal`). The products'
fragments follow the base schema unchanged.

`schemaFragmentProblemOf({ namespace, fragment })` checks a product's
fragment before it is composed. It returns why the fragment is refused:

- something other than `definition` and `caveat` blocks, or a block that
  does not close: `its SpiceDB schema cannot be read`;
- a definition or caveat not named `<namespace>/<name>`;
- a definition without exactly `relation tenant: tenant`;
- a permission that is not an intersection ending with `& tenant->member`
  (a `+` or `-` outside parentheses would reach past the gate).

```text
definition notes/notebook {
  relation tenant: tenant
  relation owner: user | service_account
  permission edit = owner & tenant->notes_edit & tenant->member
}
```
