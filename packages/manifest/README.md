# @fundusstack/manifest

Schema and validation of `<origin>/.well-known/fundus-manifest`, the manifest
every Fundus product serves. The platform's registry validates it with this
package; a product uses the same package to declare its manifest and to check
it in its own build and tests.

| Export                  | Purpose                                                                                                                              |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `manifestSchema`        | zod schema of the manifest; unknown members are rejected, optional members get their defaults                                        |
| `validateManifest`      | `IResult` with the manifest and its defaults, or a `FundusError` `invalid_manifest` (422) listing `problems`                         |
| `defineManifest`        | Declares a manifest with type checking (unknown members are type errors); returns it unchanged                                       |
| `satisfiesVersionRange` | Whether a version satisfies `requiredPlatformVersion` or a fill's `targetVersion` (`1.x`, `^1.4`, `^0.3`)                            |
| `isNormalizedPath`      | Whether a path is absolute and in normalized form; the platform's proxy uses it as well                                              |
| `namespaceOf`           | `mcp-gateway` → `mcp_gateway`, the namespace of SpiceDB definitions                                                                  |
| `remoteNameOf`          | `mcp-gateway` → `fundus_mcp_gateway`, the Module Federation name of the product's remote                                             |
| `manifestMaxBytes`      | 256 KiB, the largest manifest the platform reads                                                                                     |
| `FundusManifest`        | Type of a validated manifest, every default applied                                                                                  |
| `FundusManifestInput`   | Type of a manifest as a product writes it                                                                                            |
| `LocalizedText`, …      | Types of the parts: `ManifestPermission`, `ManifestNotification`, `ManifestNavigationEntry`, `ManifestSlotOffer`, `ManifestSlotFill` |

## Members

| Member                    | Required | Content                                                                                                     |
| ------------------------- | -------- | ----------------------------------------------------------------------------------------------------------- |
| `slug`                    | yes      | The product slug (kebab-case, not `platform`)                                                               |
| `name`, `description`     | yes, no  | Localized texts: `en` and `de` at least, plain text, up to 200 (`description`: 1000) characters             |
| `requiredPlatformVersion` | yes      | `<major>.x` (from 1) or `^<major>.<minor>`; `^0.<minor>` is that minor alone                                |
| `permissions`             | no       | `{ name, title, description }` besides `<slug>.use`; `name` snake_case, not `use`                           |
| `schema`                  | no       | SpiceDB schema fragment, definitions named `<namespace>/…` (the platform checks it)                         |
| `notifications`           | no       | `{ event, title, body }`: the event type `<slug>.<resource>.<event>` and templates with `{field}` of `data` |
| `oauthResources`          | no       | Paths served as OAuth protected resources; a whole `{parameter}` segment makes one resource per value       |

### Earlier format

`manifestVersion`, `id`, `eventPrefix`, `commands`, `apiRoutes`, a
permission's `label` and a notification's `fields` and `link` are refused.
Still accepted, but no longer read by the platform, until the module
configuration replaces them: `version` (`<major>.<minor>.<patch>`), `module`
(`{ entry }`), `navigation` (at most 20 entries, one level of children) and
`slots`. `events` is accepted until products send `<slug>.<resource>.<event>`
types: a notification may name one of the listed events instead.

`validateManifest` also checks the rules across members: permissions that are
named are `use` or declared, names, ids and events are unique, offered slots
are named `<slug>.<view>.<place>`, a fill of another product's or the
platform's slot sets `targetVersion`, a notification's event is one of
`events` or, without them, starts with `<slug>.`, and templates use `{` and
`}` only for `{field}` placeholders. Paths must be absolute and normalized:
no `.` or `..` segments, no `//`, no `\`, no query or fragment, no
percent-encoding.

What needs the installation is checked by the platform: that `slug` is the
configured one, that the platform version satisfies
`requiredPlatformVersion` and that the SpiceDB fragment follows the isolation rules.

```ts
// packages/notes-contracts/src/manifest.ts
import { defineManifest } from "@fundusstack/manifest";

export const manifest = defineManifest({
  slug: "notes",
  name: { en: "Notes", de: "Notizen" },
  requiredPlatformVersion: "^3.2",
  permissions: [
    {
      name: "manage_notes",
      title: { en: "Manage notes", de: "Notizen verwalten" },
      description: { en: "Create and delete notebooks.", de: "Notizbücher anlegen und löschen." },
    },
  ],
  notifications: [
    {
      event: "notes.notebook.shared",
      title: { en: "A notebook was shared with you", de: "Ein Notizbuch wurde mit dir geteilt" },
      body: { en: "Open it to read along.", de: "Öffne es, um mitzulesen." },
    },
  ],
});

// a test of the product
import { validateManifest } from "@fundusstack/manifest";

expect(validateManifest(manifest).ok).toBe(true);
```

## Tests

`pnpm test` runs the tests in `test/`. They import the package only by its name
`@fundusstack/manifest`, as its consumers do.
