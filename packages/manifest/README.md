# @funduslabs/manifest

Schema and validation of `<origin>/fundus-manifest.json`, the manifest every
Fundus product serves (ADR G-0011 §4.3, ADR G-0016 §6). The platform's
registry validates it with this package; a product uses the same package to
declare its manifest in `<slug>-contracts` and to check it in its own build
and tests.

| Export                  | Purpose                                                                                                                                                                     |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `manifestSchema`        | zod schema of manifest version 1; unknown members are rejected, optional members get their defaults                                                                         |
| `validateManifest`      | `Result` with the manifest and its defaults, or a `FundusError` `invalid_manifest` (422) listing `problems`                                                                 |
| `defineManifest`        | Declares a manifest with type checking (unknown members are type errors); returns it unchanged                                                                              |
| `satisfiesVersionRange` | Whether a version satisfies `requiredPlatformVersion` or a fill's `targetVersion` (`1.x`, `^1.4`, `^0.3`)                                                                   |
| `isNormalizedPath`      | Whether a path is absolute and in normalized form (ADR G-0016 §6.1.7); the platform's proxy uses it as well                                                                 |
| `namespaceOf`           | `mcp-gateway` → `mcp_gateway`, the namespace of SpiceDB definitions                                                                                                         |
| `remoteNameOf`          | `mcp-gateway` → `fundus_mcp_gateway`, the Module Federation name of the product's remote                                                                                    |
| `manifestMaxBytes`      | 256 KiB, the largest manifest the platform reads                                                                                                                            |
| `FundusManifest`        | Type of a validated manifest, every default applied                                                                                                                         |
| `FundusManifestInput`   | Type of a manifest as a product writes it                                                                                                                                   |
| `LocalizedText`, …      | Types of the parts: `ManifestPermission`, `ManifestNavigationEntry`, `ManifestCommand`, `ManifestNotification`, `ManifestApiRoute`, `ManifestSlotOffer`, `ManifestSlotFill` |

## Members

| Member                    | Required | Content                                                                                                         |
| ------------------------- | -------- | --------------------------------------------------------------------------------------------------------------- |
| `manifestVersion`         | yes      | `1`                                                                                                             |
| `id`                      | yes      | The product slug (kebab-case, not `platform`)                                                                   |
| `name`, `description`     | yes, no  | Localized texts: `en` and `de` at least, plain text, up to 200 (`description`: 1000) characters                 |
| `version`                 | yes      | `<major>.<minor>.<patch>` without prerelease                                                                    |
| `requiredPlatformVersion` | yes      | `<major>.x` (from 1) or `^<major>.<minor>`; `^0.<minor>` is that minor alone                                    |
| `eventPrefix`             | yes      | snake_case, not `platform`; unique across products (ADR G-0014)                                                 |
| `module`                  | yes      | `{ entry }`: path of `mf-manifest.json` below `/module/<version>/`                                              |
| `navigation`              | no       | `{ id, label, path, icon, permission?, children? }`, one level of children, at most 20 entries in all           |
| `commands`                | no       | `{ id, label, path, action?, icon, keywords?, permission? }` of the host's command menu (⌘K), at most 20        |
| `permissions`             | no       | `{ name, label, description }` besides `<slug>.use` ; `name` snake_case, not `use`                              |
| `schema`                  | no       | SpiceDB schema fragment, definitions named `<namespace>/…` (the platform checks it)                             |
| `events`                  | no       | Event types `<eventPrefix>.<snake_resource>_<past_tense>`                                                       |
| `notifications`           | no       | `{ event, fields, title, body, link? }` with `{field}` placeholders of listed fields (ADR G-0016 §6.2)          |
| `apiRoutes`               | no       | `{ pathPrefix, methods?, permission }`: the proxy applies the longest prefix that matches on segment boundaries |
| `oauthResources`          | no       | Paths served as OAuth protected resources; a whole `{parameter}` segment makes one resource per value           |
| `slots`                   | no       | `{ offers: { id, description }[], fills: { slot, expose, targetVersion?, label?, order?, permission? }[] }`     |

Besides each member's format, `validateManifest` checks the rules across
members: every event type starts with `<eventPrefix>.`, every permission
that navigation, commands, API routes and slot fills name is `use` or declared, names
and ids are unique, no two API routes share a prefix and a method, offered
slots are named `<id>.<view>.<place>`, a fill of another product's or the
platform's slot sets `targetVersion`, and notifications use only listed
events and fields, with link placeholders filling whole segments. Paths
(`module.entry`, navigation, commands, `apiRoutes`, `oauthResources`, notification
links) must be absolute and normalized: no `.` or `..` segments, no `//`,
no `\`, no query or fragment, and no percent-encoding at all (the
platform compares decoded request paths). `isNormalizedPath` checks request
paths: it refuses percent-encoded `/`, `\` and unreserved characters.

The host's command menu (⌘K or Ctrl+K) already lists every navigation
entry. `commands` adds what a user does rather than where they go, such as
"Create notebook": choosing one opens `/<slug><path>`, with
`?action=<action>` when the command has one, and the page answers the action
with `useRequestedAction` of `@funduslabs/module-sdk`, for example by
opening its create dialog. Like navigation, the platform hands the host only
the commands whose permission the user holds.

What needs the installation is checked by the platform: that `id` is the
configured slug, that the platform version satisfies
`requiredPlatformVersion`, that no other product holds the event prefix
and that the SpiceDB fragment follows the isolation rules.

```ts
// packages/notes-contracts/src/manifest.ts
import { defineManifest } from "@funduslabs/manifest";

export const manifest = defineManifest({
  manifestVersion: 1,
  id: "notes",
  name: { en: "Notes", de: "Notizen" },
  version: "1.4.0",
  requiredPlatformVersion: "1.x",
  eventPrefix: "note",
  module: { entry: "/mf-manifest.json" },
  navigation: [
    { id: "notebooks", label: { en: "Notebooks", de: "Notizbücher" }, path: "/notebooks", icon: "book" },
  ],
  permissions: [
    {
      name: "manage_notes",
      label: { en: "Manage notes", de: "Notizen verwalten" },
      description: { en: "Create and delete notebooks.", de: "Notizbücher anlegen und löschen." },
    },
  ],
  events: ["note.notebook_shared"],
  notifications: [
    {
      event: "note.notebook_shared",
      fields: ["notebookId"],
      title: { en: "A notebook was shared with you", de: "Ein Notizbuch wurde mit dir geteilt" },
      body: { en: "Open it to read along.", de: "Öffne es, um mitzulesen." },
      link: "/notebooks/{notebookId}",
    },
  ],
  apiRoutes: [{ pathPrefix: "/admin", permission: "manage_notes" }],
});

// a test of the product
import { validateManifest } from "@funduslabs/manifest";

expect(validateManifest(manifest).ok).toBe(true);
```
