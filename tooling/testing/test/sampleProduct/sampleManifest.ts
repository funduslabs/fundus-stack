import type { FundusManifestInput } from "@funduslabs/manifest";

/**
 * The manifest of the sample product `notes`: one declared permission
 * guarding `/admin`, one SpiceDB definition and one event type.
 */
export const sampleManifest = {
  id: "notes",
  name: "Notes",
  version: "1.0.0",
  permissions: [{ name: "manage", label: "Manage notes" }],
  schema: `
definition notes/notebook {
  relation tenant: tenant
  relation owner: user | service_account

  permission view = owner & tenant->member
}
`,
  events: ["notes.notebook.created"],
  routes: [{ pathPrefix: "/admin", permission: "manage" }],
} satisfies FundusManifestInput;
