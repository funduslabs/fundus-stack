/** A localized text with the same words in English and German. */
function text(words: string): { en: string; de: string } {
  return { en: words, de: words };
}

/**
 * The platform range every valid stub product accepts: the running
 * platform's own minor (major from 1), so a version bump of service-platform
 * does not make the stub products incompatible.
 */
const [major = "0", minor = "0"] = (process.env.PLATFORM_VERSION ?? "0.0.0").split(".");
const platformRange = major === "0" ? `^0.${minor}` : `${major}.x`;

/** What every test manifest has: the platform range. */
const base = { requiredPlatformVersion: platformRange };

/**
 * The manifests the stub product serves (see `startStubProduct`), in the
 * current format. `notes` declares `notes.notebook.shared` as a
 * notification, the secret `SMTP_PASSWORD` and `import_files` as off in demos; `legacy` needs a platform major version that does not
 * exist; `wonky` is invalid (a misspelled `apiRoute`, and it declares the
 * implicit `use`); `ungated` has a permission that does not end with
 * `& tenant->member`; `copycat` keeps `eventPrefix`, a member of the
 * earlier format; `bulky` is larger than 256 KiB; `work-log` has a slug
 * with a hyphen, so its permission ids changed with migration 0016
 * (`work_log.read_records` before), and its `sign_off` is people-only. `moved` is served as a redirect (see
 * `startStubProduct`).
 */
export const stubManifests: Readonly<Record<string, unknown>> = {
  notes: {
    ...base,
    slug: "notes",
    name: { en: "Notes", de: "Notizen" },
    description: { en: "Shared notebooks.", de: "Geteilte Notizbücher." },
    websiteUrl: "https://example.com/products/notes",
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
      "  /** Only the services of the installation that the tenant has enabled. */",
      "  permission count = tenant->service & tenant->member",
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
        link: "/notebooks/{notebook}",
      },
    ],
    oauthResources: ["/mcp", "/mcp/{virtualServer}"],
    secrets: [{ name: "SMTP_PASSWORD", description: text("Password of the mail server.") }],
    demoFeatures: [{ name: "import_files", title: { en: "Import files", de: "Dateien importieren" } }],
  },
  wiki: {
    ...base,
    slug: "wiki",
    name: text("Wiki"),
  },
  ungated: {
    ...base,
    slug: "ungated",
    name: text("Ungated"),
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
    requiredPlatformVersion: "9.x",
  },
  wonky: {
    ...base,
    slug: "wonky",
    name: text("Wonky"),
    permissions: [{ name: "use", title: text("Use"), description: text("Use") }],
    apiRoute: [{ pathPrefix: "/admin", permission: "use" }],
  },
  copycat: {
    ...base,
    slug: "copycat",
    name: text("Copycat"),
    eventPrefix: "notes",
  },
  bulky: {
    ...base,
    slug: "bulky",
    name: text("Bulky"),
    schema: `/* ${"x".repeat(256 * 1024)} */`,
  },
  "work-log": {
    ...base,
    slug: "work-log",
    name: text("Work log"),
    permissions: [
      {
        name: "read_records",
        title: text("Read work records"),
        description: text("Read the records of the work log."),
      },
      {
        name: "sign_off",
        title: text("Sign off work records"),
        description: text("Confirm the records of the work log as a person."),
        isPeopleOnly: true,
      },
    ],
  },
};
