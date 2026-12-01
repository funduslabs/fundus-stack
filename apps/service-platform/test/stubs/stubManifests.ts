/**
 * The manifests the stub product serves at `/<product>/fundus-manifest.json`.
 * `legacy` needs a platform major version that does not exist; `wonky`
 * is invalid (no version, and it declares the implicit `use`); `ungated`
 * has a permission that does not end with `& tenant->member`.
 */
export const stubManifests: Readonly<Record<string, unknown>> = {
  notes: {
    id: "notes",
    name: "Notes",
    description: "Shared notebooks.",
    version: "1.4.0",
    requiredPlatformVersion: "0.x",
    permissions: [
      { name: "edit", label: "Edit notebooks", description: "Write in the notebooks one owns." },
      { name: "manage", label: "Manage notes", description: "Change the settings of notes." },
    ],
    schema: [
      "/** A notebook of the notes product. */",
      "definition notes/notebook {",
      "  relation tenant: tenant",
      "  relation owner: user | service_account",
      "  relation reader: user | service_account | team#member | team#all_members",
      "  permission read = (owner + reader) & tenant->notes_use & tenant->member",
      "  permission edit = owner & tenant->notes_edit & tenant->member",
      "}",
    ].join("\n"),
    events: ["notes.notebook.created", "notes.notebook.archived"],
    routes: [{ pathPrefix: "/admin", permission: "manage" }],
    oauthResources: ["/mcp", "/mcp/{virtualServer}"],
  },
  wiki: { id: "wiki", name: "Wiki", version: "2.0.0", events: ["wiki.page.published"] },
  ungated: {
    id: "ungated",
    name: "Ungated",
    version: "1.0.0",
    schema: [
      "definition ungated/page {",
      "  relation tenant: tenant",
      "  relation reader: user | service_account",
      "  permission read = reader",
      "}",
    ].join("\n"),
  },
  legacy: { id: "legacy", name: "Legacy", version: "0.1.0", requiredPlatformVersion: "9.x" },
  wonky: { id: "wonky", name: "Wonky", permissions: [{ name: "use", label: "Use" }] },
};
