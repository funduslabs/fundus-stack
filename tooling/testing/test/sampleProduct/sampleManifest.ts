import type { FundusManifestInput } from "@funduslabs/manifest";

/**
 * The manifest of the sample product `notes`: one declared permission
 * guarding `/admin`, one SpiceDB definition (with a comment naming base
 * definitions, which the fake platform must not take for the product's)
 * and two event types.
 */
export const sampleManifest = {
  id: "notes",
  name: "Notes",
  version: "1.0.0",
  permissions: [{ name: "manage", label: "Manage notes" }],
  schema: `
// The platform's definition tenant and user are not part of this fragment.
definition notes/notebook {
  relation tenant: tenant
  relation owner: user | service_account
  relation reader: user:*

  permission view = (owner + reader) & tenant->member
}
`,
  events: ["notes.notebook.created", "notes.notebook.deleted"],
  routes: [{ pathPrefix: "/admin", permission: "manage" }],
} satisfies FundusManifestInput;
