# @funduslabs/manifest

## 0.1.0

### Minor Changes

- 230156a: Add `@funduslabs/manifest`, the schema of `fundus-manifest.json` extracted from service-platform: `manifestSchema`, `validateManifest`, `defineManifest` and the types `FundusManifest` and `FundusManifestInput`.
- 8169895: `oauthResources` accept `{parameter}` segments, e.g. `/mcp/{virtualServer}`, for one OAuth resource per value of the segment (the platform matches a value of unreserved characters without a leading dot). `{` and `}` are only allowed as a whole `{parameter}` segment; every other path stays valid.

### Patch Changes

- Updated dependencies [e1678dc]
- Updated dependencies [d9f1fe2]
- Updated dependencies [4b209a6]
  - @funduslabs/core@0.1.0
