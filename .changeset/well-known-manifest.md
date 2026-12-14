---
"@funduslabs/manifest": minor
"@funduslabs/testing": minor
"@funduslabs/platform-sdk": minor
"@funduslabs/service-platform": minor
---

The service manifest is served at `/.well-known/fundus-manifest` and takes the reduced format: `slug`,
`requiredPlatformVersion`, `name`, `description`, `permissions` with `title` and `description`, `schema`,
`notifications` with templates and `oauthResources`. A product whose manifest cannot be fetched stays in use
with the last valid one, and the owner and the admins read why a product is off as `statusReason`.

Breaking:

- The contract suite of `@funduslabs/testing` requires the manifest at `/.well-known/fundus-manifest`.
- In the types of `@funduslabs/manifest`, `id` is now `slug` and a permission's `label` is `title`;
  `manifestVersion`, `version`, `eventPrefix` and `module` are optional.

The platform still accepts the earlier names, the earlier members and `/fundus-manifest.json`.
