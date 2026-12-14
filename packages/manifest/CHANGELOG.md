# @funduslabs/manifest

## 0.3.1

### Patch Changes

- 17850f6: Permission ids are `<slug>.<name>` (`mcp-gateway.use`, before `mcp_gateway.use`), and the `namespace` of a permission is the slug. SpiceDB names are unchanged (`mcp_gateway_use`); `@funduslabs/authz` translates with `spiceDbPermissionNameOf`, and stored roles and assignments are migrated. Evaluations accept ids besides SpiceDB names. New platform permissions, held by owners only until assigned: `platform.manage_modules`, `platform.develop_modules` and `platform.manage_services`.

## 0.3.0

### Minor Changes

- 859bd0d: New optional member `commands`: at most 20 entries `{ id, label, path, action?, icon, keywords?, permission? }` of the host's command menu (⌘K), such as "Create notebook". Choosing one opens `/<slug><path>`, with `?action=<action>` when given. Ids are unique and a permission must be `use` or declared. New type `ManifestCommand`. A manifest that uses `commands` needs a platform that knows the member.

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
