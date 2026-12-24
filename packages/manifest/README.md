# @fundusstack/manifest

Schema and validation of `<origin>/.well-known/fundus-manifest`, the manifest
every Fundus product serves. The platform's registry validates it with this
package; a product uses the same package to declare its manifest and to check
it in its own build and tests.

| Export                  | Purpose                                                                                                       |
| ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| `manifestSchema`        | zod schema of the manifest; unknown members are rejected, optional members get their defaults                 |
| `validateManifest`      | `IResult` with the manifest and its defaults, or a `FundusError` `invalid_manifest` (422) listing `problems`  |
| `defineManifest`        | Declares a manifest with type checking (unknown members are type errors); returns it unchanged                |
| `satisfiesVersionRange` | Whether a version satisfies `requiredPlatformVersion` (`1.x`, `^1.4`, `^0.3`)                                 |
| `isNormalizedPath`      | Whether a path is absolute and in normalized form; the platform's proxy uses it as well                       |
| `namespaceOf`           | `mcp-gateway` → `mcp_gateway`, the namespace of SpiceDB definitions                                           |
| `remoteNameOf`          | `mcp-gateway` → `fundus_mcp_gateway`, the Module Federation name of the product's remote                      |
| `manifestMaxBytes`      | 256 KiB, the largest manifest the platform reads                                                              |
| `IFundusManifest`       | Type of a validated manifest, every default applied                                                           |
| `IFundusManifestSource` | Type of a manifest as a product writes it                                                                     |
| `ILocalizedText`, …     | Types of the parts: `IManifestPermission`, `IManifestNotification`, `IManifestSecret`, `IManifestDemoFeature` |

## Members

| Member                    | Required | Content                                                                                                                                                                                                                                                                                                            |
| ------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `slug`                    | yes      | The product slug (kebab-case, not `platform`)                                                                                                                                                                                                                                                                      |
| `name`, `description`     | yes, no  | Localized texts: `en` and `de` at least, plain text, up to 200 (`description`: 1000) characters                                                                                                                                                                                                                    |
| `requiredPlatformVersion` | yes      | `<major>.x` (from 1) or `^<major>.<minor>`; `^0.<minor>` is that minor alone                                                                                                                                                                                                                                       |
| `permissions`             | no       | `{ name, title, description, isPeopleOnly? }` besides `<slug>.use`; `name` snake_case, not `use`; `isPeopleOnly` (default `false`): no service account may hold it                                                                                                                                                 |
| `schema`                  | no       | SpiceDB schema fragment, definitions named `<namespace>/…` (the platform checks it)                                                                                                                                                                                                                                |
| `notifications`           | no       | `{ event, title, body, link? }`: the event type `<slug>.<resource>.<event>`, templates with `{field}` of `data`, and the page it is about below `/<slug>` in the console                                                                                                                                           |
| `oauthResources`          | no       | Paths served as OAuth protected resources; a whole `{parameter}` segment makes one resource per value                                                                                                                                                                                                              |
| `secrets`                 | no       | `{ name, description }`: the secrets the service needs from the secret store of the tenant, up to 100; `name` is a valid name of an environment variable, by which the service asks for the value once an admin bound a secret to it                                                                               |
| `demoFeatures`            | no       | `{ name, title }`: the features that are off in demos, up to 100; `name` snake_case. The service refuses them with `createRequireFeature` of `@fundusstack/platform-sdk` and the module asks `useFeature`: [Features that are off in demos](../../.docs/demo-features.md). Needs a platform that knows this member |

No other member is accepted. The members of the earlier format
(`manifestVersion`, `id`, `version`, `eventPrefix`, `module`, `navigation`,
`commands`, `events`, `apiRoutes`, `slots`, a permission's `label`, a
notification's `fields`) are refused like any unknown member.
Navigation, commands and plugins belong to the module configuration of
`@fundusstack/module-sdk`; the events a service publishes and consumes, the
webhooks it receives and its MCP tools are declared in its OpenAPI documents
(`x-fundus-events`, `x-fundus-consumes`, `x-fundus-mcp-tools`), not here.

`validateManifest` also checks the rules across members: names of
permissions, of secrets and of features that are off in demos are unique, a notification's event starts with `<slug>.`, and templates use `{`
and `}` only for `{field}` placeholders.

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
      link: "/notebooks/{notebookId}",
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
