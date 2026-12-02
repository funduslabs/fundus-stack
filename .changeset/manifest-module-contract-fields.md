---
"@funduslabs/manifest": minor
---

Manifest version 1 of ADR G-0016: `manifestVersion`, localized `name`, `description` and permission texts, a required `requiredPlatformVersion` range (`1.x`, `^1.4`), `eventPrefix`, `module.entry`, `navigation`, `notifications`, `slots`, and `routes` renamed to `apiRoutes`. Unknown members are now rejected, paths must be normalized, event types must start with the event prefix, and the rules across members are checked (declared permissions, unique ids, overlapping API routes, slot names, notification placeholders, 256 KiB). New helpers: `satisfiesVersionRange`, `isNormalizedPath`, `namespaceOf`, `remoteNameOf`, `manifestMaxBytes` and the types of the parts. Breaking: manifests of 0.1 no longer validate.
