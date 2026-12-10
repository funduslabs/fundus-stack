import packageJson from "../../package.json" with { type: "json" };

/** A localized text with the same words in English and German. */
function text(words: string): { en: string; de: string } {
  return { en: words, de: words };
}

/**
 * The platform range every valid stub product accepts: the running
 * platform's own minor (major from 1), so a version bump of service-platform
 * does not make the stub products incompatible.
 */
const [major = "0", minor = "0"] = packageJson.version.split(".");
const platformRange = major === "0" ? `^0.${minor}` : `${major}.x`;

/** What every valid test manifest has: manifest version, platform range and remote. */
const base = {
  manifestVersion: 1,
  requiredPlatformVersion: platformRange,
  module: { entry: "/mf-manifest.json" },
};

/**
 * The manifests the stub product serves at `/<product>/fundus-manifest.json`.
 * `notes` has a navigation entry, a command and a fill of the platform's home page
 * only for holders of `notes.manage`, and fills a slot `wiki` offers, but
 * for a version of `wiki` that is not the one served; `wiki` emits events under the prefix `encyclopedia`, not its namespace;
 * `legacy` needs a platform major version that does not exist; `wonky`
 * is invalid (no version, a misspelled `apiRoute`, and it declares the
 * implicit `use`); `ungated` has a permission that does not end with
 * `& tenant->member`; `copycat` claims the event prefix `notes` that
 * `notes`, listed before it, holds; `bulky` is larger than 256 KiB.
 * `moved` is served as a redirect (see `startStubProduct`).
 */
export const stubManifests: Readonly<Record<string, unknown>> = {
  notes: {
    ...base,
    id: "notes",
    name: { en: "Notes", de: "Notizen" },
    description: { en: "Shared notebooks.", de: "Geteilte Notizbücher." },
    version: "1.4.0",
    eventPrefix: "notes",
    navigation: [
      { id: "notebooks", label: { en: "Notebooks", de: "Notizbücher" }, path: "/notebooks", icon: "book" },
      { id: "settings", label: text("Settings"), path: "/settings", icon: "settings", permission: "manage" },
    ],
    commands: [
      {
        id: "create-notebook",
        label: { en: "Create notebook", de: "Notizbuch anlegen" },
        path: "/notebooks",
        action: "create",
        icon: "book",
      },
      {
        id: "reindex",
        label: text("Reindex"),
        path: "/",
        action: "reindex",
        icon: "zap",
        permission: "manage",
      },
    ],
    slots: {
      offers: [],
      fills: [
        { slot: "platform.home.widgets", expose: "./RecentNotes", targetVersion: platformRange, order: 1 },
        {
          slot: "platform.home.widgets",
          expose: "./NoteAdmin",
          targetVersion: platformRange,
          permission: "manage",
        },
        { slot: "wiki.page.sidebar", expose: "./WikiNotes", targetVersion: "^1.0" },
      ],
    },
    permissions: [
      {
        name: "edit",
        label: { en: "Edit notebooks", de: "Notizbücher bearbeiten" },
        description: text("Write in the notebooks one owns."),
      },
      { name: "manage", label: text("Manage notes"), description: text("Change the settings of notes.") },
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
    events: ["notes.notebook_created", "notes.notebook_archived"],
    apiRoutes: [
      { pathPrefix: "/admin", permission: "manage" },
      { pathPrefix: "/admin/help", methods: ["GET"], permission: "use" },
    ],
    oauthResources: ["/mcp", "/mcp/{virtualServer}"],
  },
  wiki: {
    ...base,
    id: "wiki",
    name: text("Wiki"),
    version: "2.0.0",
    eventPrefix: "encyclopedia",
    slots: { offers: [{ id: "wiki.page.sidebar", description: text("Next to a page.") }] },
    events: ["encyclopedia.page_published"],
  },
  ungated: {
    ...base,
    id: "ungated",
    name: text("Ungated"),
    version: "1.0.0",
    eventPrefix: "ungated",
    schema: [
      "definition ungated/page {",
      "  relation tenant: tenant",
      "  relation reader: user | service_account",
      "  permission read = reader",
      "}",
    ].join("\n"),
  },
  legacy: {
    ...base,
    id: "legacy",
    name: text("Legacy"),
    version: "0.1.0",
    eventPrefix: "legacy",
    requiredPlatformVersion: "9.x",
  },
  wonky: {
    ...base,
    id: "wonky",
    name: text("Wonky"),
    eventPrefix: "wonky",
    permissions: [{ name: "use", label: text("Use"), description: text("Use") }],
    apiRoute: [{ pathPrefix: "/admin", permission: "use" }],
  },
  copycat: {
    ...base,
    id: "copycat",
    name: text("Copycat"),
    version: "1.0.0",
    eventPrefix: "notes",
    events: ["notes.notebook_copied"],
  },
  bulky: {
    ...base,
    id: "bulky",
    name: text("Bulky"),
    version: "1.0.0",
    eventPrefix: "bulky",
    schema: `/* ${"x".repeat(256 * 1024)} */`,
  },
};
