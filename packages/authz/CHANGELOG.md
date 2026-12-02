# @funduslabs/authz

## 0.1.1

### Patch Changes

- 3538908: The README lists every export of the package, its types included.

## 0.1.0

### Minor Changes

- b170d59: Add `@funduslabs/authz`, the SpiceDB HTTP API client extracted from service-platform: permission checks, lookups, relationship reads, writes and deletes, schema, `isSpiceDbInvalidArgument`.
- 4f336f1: Add `composeSchema`, which composes the platform's SpiceDB base schema with the permission catalogue and the products' fragments, and `schemaFragmentProblemOf`, which checks a product's fragment against ADR G-0011 §7.4.6 (`<namespace>/…` names, `relation tenant: tenant`, every permission ending with `& tenant->member`). Moved from service-platform.

### Patch Changes

- 87908ad: README: products reach the authorisation API through `@funduslabs/platform-sdk`, not through this package.
