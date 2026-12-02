import type { FundusManifestInput } from "@funduslabs/manifest";

/**
 * The manifest of the sample product `notes`: one declared permission
 * guarding `/admin`, one SpiceDB definition (with a comment naming base
 * definitions, which the fake platform must not take for the product's)
 * and two event types.
 */
export const sampleManifest = {
  manifestVersion: 1,
  id: "notes",
  name: { en: "Notes", de: "Notizen" },
  version: "1.0.0",
  requiredPlatformVersion: "^0.1",
  eventPrefix: "notes",
  module: { entry: "/mf-manifest.json" },
  permissions: [
    {
      name: "manage",
      label: { en: "Manage notes", de: "Notizen verwalten" },
      description: { en: "Change the settings of notes.", de: "Einstellungen von Notizen ändern." },
    },
  ],
  schema: `
// The platform's definition tenant and user are not part of this fragment.
definition notes/notebook {
  relation tenant: tenant
  relation owner: user | service_account
  relation reader: user:*

  permission view = (owner + reader) & tenant->member
}
`,
  events: ["notes.notebook_created", "notes.notebook_deleted"],
  apiRoutes: [{ pathPrefix: "/admin", permission: "manage" }],
} satisfies FundusManifestInput;
