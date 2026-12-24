# @fundusstack/authz

Authorisation for Fundus services: a `fetch` client for SpiceDB's HTTP API. No gRPC.
Every function takes a context with `spiceDb: { url, presharedKey }`. Every function that calls SpiceDB returns
an `IResult` whose error is a `ISpiceDbError` value (`spiceDbStatus`, `code`, `detail`, `cause`): `spiceDbStatus` is SpiceDB's
HTTP status, or `undefined` when SpiceDB could not be reached or its answer could not be read. `code` says what SpiceDB
refused without the ids `detail` may hold, so it may be logged, e.g. `ERROR_REASON_SCHEMA_TYPE_ERROR delete_relation role#notes_use`.

Every call has a time limit: SpiceDB has 5 seconds to answer, and 30 for `writeSchema` and `deleteRelationships`, whose work
grows with what it stores. After that the call fails like one that could not reach SpiceDB.

| Export                              | Purpose                                                                                                                                                 |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `checkPermission`                   | One check; `{ allowed, checkedAt }` with the ZedToken                                                                                                   |
| `checkBulkPermissions`              | Several checks in one call                                                                                                                              |
| `lookupResources`, `lookupSubjects` | Ids a subject may reach (at most `limit` of them), subjects that hold a permission                                                                      |
| `readRelationships`                 | Stored relationships matching a filter, also by an id prefix (`resourceIdPrefix`)                                                                       |
| `writeRelationships`                | Touch, create or delete relationships; returns the ZedToken                                                                                             |
| `deleteRelationships`               | Delete by filter, also by an id prefix                                                                                                                  |
| `readSchema`, `writeSchema`         | The schema                                                                                                                                              |
| `isSpiceDbInvalidArgument`          | Whether a `ISpiceDbError` is SpiceDB refusing the request (`400`) rather than being down                                                                |
| `composeSchema`                     | The platform's base schema with the catalogue's permissions and product fragments                                                                       |
| `schemaFragmentProblemOf`           | Why a product's schema fragment breaks the fragment rules, or `undefined`                                                                               |
| Types                               | `ISpiceDbContext`, `IConsistency`, `IRelationship`, `IRelationshipUpdate`, `IObjectReference`, `ISubjectReference`, `ISpiceDbError`, inputs and results |

`IConsistency` is `minimizeLatency` (default), `full` or `atLeastAsFresh`
with a ZedToken. A service's relationship writes of a state change go
through its outbox, not straight through this client. Products do not use
this package: they reach SpiceDB only through the platform's authorisation
API (`/authz/*`), with `platform.authz` of `@fundusstack/platform-sdk`.

## Schema composition

The platform owns the base schema (`tenant`, `role`, `user`,
`service_account`, `team`, `product`, `product_namespace`, `operator`,
`installation`, `delegation`, `customer_permission`, `customer_resource`,
`secrets/folder`, `secrets/secret`, `secrets/binding`). It starts with `use expiration`, so a
relationship may carry `expiresAt`, which `writeRelationships` sends and
`readRelationships` returns. The
operators of an installation are `operator` objects that are a `member` of
the one `installation`, which gives them its permission `operator`; the service
account that is its `demo_manager` holds `manage_demos`. The `filler` of a
`tenant` is that service account while it fills a demo with example data (`fill`).
`composeSchema({ permissions, products })` writes one `tenant` permission
per catalogue permission (`platform.manage_users` becomes
`platform_manage_users`), held by owners, direct assignees and the
assignees of roles that contain it; a product's permissions also need the
product being enabled for the tenant (`enabled_<namespace>->principal`). A
product's permission with `isPeopleOnly` accepts only users:
`assigned_<permission>` takes `user`, a role grants it only through
`user:*`, and it needs `enabled_<namespace>->person` (`product#person` is
`user:*`), so no service account holds it, not even as owner or team member.
Write `product:<slug>#person@user:*` with `principal`. The products'
fragments follow the base schema unchanged. The catalogue must contain
`platform.view_access` and `platform.manage_secrets`, to which the base schema
refers.

A permission that a customer service of one tenant declares
(`x-invoices.approve`) is no permission of `tenant`, since the schema is the
same for every tenant: it is the object
`customer_permission:<tenant>/<slug>/<name>`, whose permission `held` the
tenant's owners hold, as do its `assignee`s and the assignees of the `role`s
that contain it, while they are members of the tenant. Its relationships are
data the platform writes, so registering a customer service never changes
the schema. Its resources are objects of `customer_resource`,
`<tenant>/<slug>/<kind>/<id>`, with `owner`, `editor`, `viewer` and a
`parent`: `manage`, `edit` and `view` follow the parent.

The secret store of the platform has three definitions; `secrets` is therefore no
namespace of a product. Rights are given on a `secrets/folder` (`lister`,
`revealer`, `writer`, `manager`, `consumer`) and reach every folder below it
through `parent`: `view`, `reveal`, `write`, `manage` and `use`. A
`secrets/secret` has the permissions of its `folder`. `tenant#platform_manage_secrets`
holds all of them except `reveal`, which has to be given and which, through
`person` (`user:*`), no service account ever holds. A `secrets/binding` lets its
`consumer`, the service account of a service of the tenant, `resolve` a secret.

The base schema also holds the permissions of services, which are no
permissions of the catalogue, so no tenant can give them to anyone. The
platform writes `tenant#service@service_account:<slug>` for the service
account of each service, and `product_namespace:<namespace>#writer` for the
service that writes a namespace:

| Permission                            | Held by                                                                                      |
| ------------------------------------- | -------------------------------------------------------------------------------------------- |
| `tenant#platform_check_access`        | `platform_view_access`, a `service` that is a `member`, and an `event_publisher` that is one |
| `tenant#platform_read_relationships`  | `platform_view_access`, every `service` and `event_publisher`                                |
| `tenant#platform_write_relationships` | every `service` and `event_publisher`                                                        |
| `tenant#platform_publish_events`      | every `service` and `event_publisher`                                                        |
| `product_namespace#write`             | the `writer` of the namespace                                                                |

A `delegation` (policy § 9.7 (2)) is written by the platform alone, since
it is no definition of a product's namespace: `tenant`, the user as
`delegator`, the service account of a service as `delegate` with the
delegation's expiry, and the service account of every receiver it may call
for the user as `receiver` (`platform` for the platform). The platform
issues a JWT for the user to the service only when `act` (the service),
`delegator_active` (the user) and `reach` (the receiver) all hold.

`schemaFragmentProblemOf({ namespace, fragment })` checks a product's
fragment before it is composed. It returns why the fragment is refused:

- something other than `definition` and `caveat` blocks, a block that
  does not close, nested braces, string literals or a statement other than
  `relation` and `permission`: `its SpiceDB schema cannot be read`;
- a definition or caveat not named `<namespace>/<name>`;
- a definition without exactly `relation tenant: tenant`;
- a permission that does not end with `& tenant->member`, or has a `+` or
  `-` outside parentheses before it. Write unions and exclusions in
  parentheses, `(owner + reader) & tenant->member`, so the gate covers the
  whole expression whatever SpiceDB's operator precedence.

Statements split the way SpiceDB splits them: at `;` and at a line that
ends in a name, `)` or `*`. The check refuses what it cannot read rather
than guessing, so a fragment it accepts is one whose permissions all carry
the gate.

```text
definition notes/notebook {
  relation tenant: tenant
  relation owner: user | service_account
  permission edit = owner & tenant->notes_edit & tenant->member
}
```

## Tests

`pnpm test` runs the tests in `test/`. They import the package only by its name
`@fundusstack/authz`, as its consumers do. MSW plays SpiceDB.
