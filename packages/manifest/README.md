# @funduslabs/manifest

Schema and validation of `<origin>/fundus-manifest.json`, the manifest every
Fundus product serves (ADR G-0011 §4.3). The platform's registry validates it
with this package; a product uses the same package to declare its manifest in
`<slug>-contracts` and to check it in its own build and tests.

| Export                | Purpose                                                                                                     |
| --------------------- | ----------------------------------------------------------------------------------------------------------- |
| `manifestSchema`      | zod schema of the manifest; unknown members are ignored, optional members get their defaults                |
| `validateManifest`    | `Result` with the manifest and its defaults, or a `FundusError` `invalid_manifest` (422) listing `problems` |
| `defineManifest`      | Declares a manifest with type checking (unknown members are type errors); returns it unchanged              |
| `FundusManifest`      | Type of a validated manifest, every default applied                                                         |
| `FundusManifestInput` | Type of a manifest as a product writes it                                                                   |

The manifest holds the product's `id` (its slug), `name`, `description`,
`version`, the platform major it needs (`requiredPlatformVersion`, e.g.
`1.x`), the `permissions` besides `<namespace>.use`, its SpiceDB `schema`
fragment, the `events` types it publishes, coarse `routes` permissions the
platform's proxy checks and the paths it serves as `oauthResources`. An
OAuth resource is a path; a `{parameter}` segment, as in
`/mcp/{virtualServer}`, makes one resource per value of that segment
(unreserved characters, RFC 3986 §2.3, without a leading dot). `{` and `}`
may only form such a whole segment.

```ts
// packages/notes-contracts/src/manifest.ts
import { defineManifest } from "@funduslabs/manifest";

export const manifest = defineManifest({
  id: "notes",
  name: "Notes",
  version: "1.4.0",
  requiredPlatformVersion: "1.x",
  permissions: [{ name: "manage_notes", label: "Manage notes" }],
  events: ["notes.note_created"],
  routes: [{ pathPrefix: "/admin", permission: "manage_notes" }],
});

// a test of the product
import { validateManifest } from "@funduslabs/manifest";

expect(validateManifest(manifest).ok).toBe(true);
```

Further members of the module contract (navigation, remote, slots and more)
follow with its ADR.
