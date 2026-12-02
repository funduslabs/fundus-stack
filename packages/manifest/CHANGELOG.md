# @funduslabs/manifest

## 0.2.0

### Minor Changes

- e63e2fd: Manifest version 1 of ADR G-0016: `manifestVersion`, localized `name`, `description` and permission texts, a required `requiredPlatformVersion` range (`1.x`, `^1.4`), `eventPrefix`, `module.entry`, `navigation`, `notifications`, `slots`, and `routes` renamed to `apiRoutes`. Unknown members are now rejected, paths must be normalized, event types must start with the event prefix, and the rules across members are checked (declared permissions, unique ids, overlapping API routes, slot names, notification placeholders, 256 KiB). New helpers: `satisfiesVersionRange`, `isNormalizedPath`, `namespaceOf`, `remoteNameOf`, `manifestMaxBytes` and the types of the parts. Breaking: manifests of 0.1 no longer validate.

## 0.1.0

### Minor Changes

- 230156a: Add `@funduslabs/manifest`, the schema of `fundus-manifest.json` extracted from service-platform: `manifestSchema`, `validateManifest`, `defineManifest` and the types `FundusManifest` and `FundusManifestInput`.
- 8169895: `oauthResources` accept `{parameter}` segments, e.g. `/mcp/{virtualServer}`, for one OAuth resource per value of the segment (the platform matches a value of unreserved characters without a leading dot). `{` and `}` are only allowed as a whole `{parameter}` segment; every other path stays valid.

### Patch Changes

- Updated dependencies [e1678dc]
- Updated dependencies [d9f1fe2]
- Updated dependencies [4b209a6]
  - @funduslabs/core@0.1.0
