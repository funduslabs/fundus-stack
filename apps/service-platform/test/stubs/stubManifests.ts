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

/** What every test manifest has: the platform range and, until the dropped members go, the remote. */
const base = {
  requiredPlatformVersion: platformRange,
  module: { entry: "/mf-manifest.json" },
};

/**
 * The manifests the stub product serves (see `startStubProduct`): `wiki`'s
 * in the earlier format (`id`), the others in the current one with the
 * members the platform still reads.
 * `notes` declares `notes.notebook.shared` as a notification, has a navigation entry, a command and a fill of the platform's home page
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
    slug: "notes",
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
        title: { en: "Edit notebooks", de: "Notizbücher bearbeiten" },
        description: text("Write in the notebooks one owns."),
      },
      { name: "manage", title: text("Manage notes"), description: text("Change the settings of notes.") },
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
      "/** A label, gated on membership alone: only the platform's own gate stops it when notes is disabled. */",
      "definition notes/label {",
      "  relation tenant: tenant",
      "  relation reader: user | service_account",
      "  permission read = reader & tenant->member",
      "}",
    ].join("\n"),
    notifications: [
      {
        event: "notes.notebook.shared",
        title: { en: "A notebook was shared with you", de: "Ein Notizbuch wurde mit dir geteilt" },
        body: {
          en: "Notebook {notebook} is yours to read.",
          de: "Du kannst das Notizbuch {notebook} lesen.",
        },
      },
    ],
    apiRoutes: [
      { pathPrefix: "/admin", permission: "manage" },
      { pathPrefix: "/admin/help", methods: ["GET"], permission: "use" },
    ],
    oauthResources: ["/mcp", "/mcp/{virtualServer}"],
  },
  wiki: {
    ...base,
    manifestVersion: 1,
    id: "wiki",
    name: text("Wiki"),
    version: "2.0.0",
    eventPrefix: "encyclopedia",
    slots: { offers: [{ id: "wiki.page.sidebar", description: text("Next to a page.") }] },
    events: ["encyclopedia.page_published"],
  },
  ungated: {
    ...base,
    slug: "ungated",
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
    slug: "legacy",
    name: text("Legacy"),
    version: "0.1.0",
    eventPrefix: "legacy",
    requiredPlatformVersion: "9.x",
  },
  wonky: {
    ...base,
    slug: "wonky",
    name: text("Wonky"),
    eventPrefix: "wonky",
    permissions: [{ name: "use", title: text("Use"), description: text("Use") }],
    apiRoute: [{ pathPrefix: "/admin", permission: "use" }],
  },
  copycat: {
    ...base,
    slug: "copycat",
    name: text("Copycat"),
    version: "1.0.0",
    eventPrefix: "notes",
    events: ["notes.notebook_copied"],
  },
  bulky: {
    ...base,
    slug: "bulky",
    name: text("Bulky"),
    version: "1.0.0",
    eventPrefix: "bulky",
    schema: `/* ${"x".repeat(256 * 1024)} */`,
  },
};
