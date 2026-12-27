import { describe, expect, expectTypeOf, it } from "vitest";
import {
  defineManifest,
  type IFundusManifest,
  type IFundusManifestSource,
  isNormalizedPath,
  type ILocalizedText,
  MANIFEST_MAX_BYTES,
  manifestSchema,
  namespaceOf,
  remoteNameOf,
  satisfiesVersionRange,
  validateManifest,
} from "@fundusstack/platform-sdk/manifest";

/** A localized text with the same words in both languages. */
function text(words: string): ILocalizedText {
  return { en: words, de: words };
}

const minimal = {
  slug: "notes",
  name: { en: "Notes", de: "Notizen" },
  requiredPlatformVersion: "1.x",
} as const;

const full = {
  ...minimal,
  description: { en: "Shared notes", de: "Geteilte Notizen", fr: "Notes partagées" },
  permissions: [
    {
      name: "manage_notes",
      title: text("Manage notes"),
      description: text("Create and delete notes"),
      isPeopleOnly: false,
    },
    { name: "read_drafts", title: text("Read drafts"), description: text("Read drafts"), isPeopleOnly: true },
  ],
  schema: "definition notes/note {\n  relation tenant: tenant\n}",
  notifications: [
    {
      event: "notes.note.shared",
      title: { en: "A note was shared", de: "Eine Notiz wurde geteilt" },
      body: { en: "Note {noteId} now has {count} readers.", de: "Notiz {noteId} hat {count} Leser." },
      link: "/notes/{noteId}",
    },
  ],
  oauthResources: ["/mcp", "/mcp/{virtualServer}"],
  secrets: [{ name: "SMTP_PASSWORD", description: text("Password of the mail server") }],
  demoFeatures: [{ name: "import_files", title: text("Import files") }],
};

/** The locations of the problems of a manifest that must be invalid. */
function problemsOf(value: unknown): string[] {
  const result = validateManifest(value);
  if (result.isOk) throw new Error("expected an invalid manifest");
  const problems = result.error.details?.["problems"] as string[];
  return problems.map((problem) => problem.split(": ")[0] ?? "");
}

describe("manifestSchema", () => {
  it("applies the defaults of every optional member", () => {
    expect(manifestSchema.parse(minimal)).toEqual({
      ...minimal,
      permissions: [],
      schema: "",
      notifications: [],
      oauthResources: [],
      secrets: [],
      demoFeatures: [],
    });
  });

  it("takes the secrets a service needs, by unique names of environment variables", () => {
    const secret = { name: "SMTP_PASSWORD", description: text("Password of the mail server") };
    expect(manifestSchema.parse({ ...minimal, secrets: [secret] }).secrets).toEqual([secret]);
    expect(problemsOf({ ...minimal, secrets: [{ ...secret, name: "smtp-password" }] })).toEqual([
      "secrets.0.name",
    ]);
    expect(problemsOf({ ...minimal, secrets: [secret, secret] })).toEqual(["secrets.1.name"]);
    expect(problemsOf({ ...minimal, secrets: [{ ...secret, value: "never" }] })).toEqual(["secrets.0"]);
  });

  it("takes the features that are off in demos, by unique snake_case names", () => {
    const feature = { name: "import_files", title: text("Import files") };
    expect(manifestSchema.parse({ ...minimal, demoFeatures: [feature] }).demoFeatures).toEqual([feature]);
    expect(problemsOf({ ...minimal, demoFeatures: [{ ...feature, name: "import-files" }] })).toEqual([
      "demoFeatures.0.name",
    ]);
    expect(problemsOf({ ...minimal, demoFeatures: [{ name: "import_files" }] })).toEqual([
      "demoFeatures.0.title",
    ]);
    expect(problemsOf({ ...minimal, demoFeatures: [feature, feature] })).toEqual(["demoFeatures.1.name"]);
    expect(problemsOf({ ...minimal, demoFeatures: [{ ...feature, isOff: false }] })).toEqual([
      "demoFeatures.0",
    ]);
  });

  it("takes the product's page on the public website, over https only", () => {
    const websiteUrl = "https://example.com/products/notes";
    expect(manifestSchema.parse({ ...minimal, websiteUrl }).websiteUrl).toBe(websiteUrl);
    expect(problemsOf({ ...minimal, websiteUrl: "http://example.com" })).toEqual(["websiteUrl"]);
    expect(problemsOf({ ...minimal, websiteUrl: "javascript:alert(1)" })).toEqual(["websiteUrl"]);
    expect(problemsOf({ ...minimal, websiteUrl: "/products/notes" })).toEqual(["websiteUrl"]);
  });

  it("marks a permission for services and people unless it is people-only", () => {
    const parsed = manifestSchema.parse({
      ...minimal,
      permissions: [{ name: "edit", title: text("Edit"), description: text("Edit") }],
    });
    expect(parsed.permissions[0]?.isPeopleOnly).toBe(false);
    expect(problemsOf({ ...full, permissions: [{ ...full.permissions[0], isPeopleOnly: "yes" }] })).toEqual([
      "permissions.0.isPeopleOnly",
    ]);
  });

  it("keeps a complete manifest", () => {
    expect(manifestSchema.parse(full)).toEqual(full);
  });

  it("rejects unknown members at every depth", () => {
    expect(problemsOf({ ...minimal, apiRoute: [] })).toEqual(["Unrecognized key"]);
    expect(problemsOf({ ...full, notifications: [{ ...full.notifications[0], x: 1 }] })).toEqual([
      "notifications.0",
    ]);
    expect(
      problemsOf({
        ...full,
        permissions: [{ name: "edit", title: text("Edit"), description: text("E"), x: 1 }],
      }),
    ).toEqual(["permissions.0"]);
  });
});

describe("validateManifest", () => {
  it("returns the manifest with defaults", () => {
    expect(validateManifest(full)).toEqual({ isOk: true, value: full });
  });

  it("lists every problem of the members with its location", () => {
    const failing = {
      slug: "Notes",
      name: { en: "Notes" },
      requiredPlatformVersion: "0.x",
      permissions: [{ name: "use", title: text("Use"), description: text("Use") }],
      oauthResources: ["mcp"],
    };
    const result = validateManifest(failing);
    expect(result.isOk).toBe(false);
    if (result.isOk) return;
    expect(result.error.code).toBe("invalid_manifest");
    expect(result.error.status).toBe(422);
    expect(problemsOf(failing)).toEqual([
      "slug",
      "name.de",
      "requiredPlatformVersion",
      "permissions.0.name",
      "oauthResources.0",
    ]);
    expect(result.error.message).toContain("permissions.0.name: use is implicit.");
  });

  it("checks the rules across members once every member is valid", () => {
    const permission = full.permissions[0];
    expect(
      problemsOf({
        ...full,
        permissions: [permission, permission],
        notifications: [{ event: "wiki.page.deleted", title: text("Deleted"), body: text("Deleted") }],
      }),
    ).toEqual(["permissions.1.name", "notifications.0.event"]);
  });

  it("checks the placeholders of notification templates", () => {
    const notification = full.notifications[0];
    const withTemplate = (template: Record<string, unknown>) => ({
      ...full,
      notifications: [{ ...notification, ...template }],
    });
    expect(problemsOf(withTemplate({ title: text("Shared by {user id}") }))).toEqual([
      "notifications.0.title.en",
      "notifications.0.title.de",
    ]);
    expect(problemsOf(withTemplate({ body: { en: "{noteId", de: "Notiz {noteId}" } }))).toEqual([
      "notifications.0.body.en",
    ]);
  });

  it("accepts a notification link whose { and } only form whole {field} segments", () => {
    const notification = full.notifications[0];
    const withLink = (link: string) => ({ ...full, notifications: [{ ...notification, link }] });
    for (const link of ["/", "/notes", "/notes/{noteId}/readers", "/{noteId}"]) {
      expect(validateManifest(withLink(link)).isOk).toBe(true);
    }
    for (const link of [
      "notes",
      "/notes/x{noteId}",
      "/notes/{note id}",
      "/notes//a",
      "/notes/../a",
      "/notes?a=1",
      "/a%20b",
    ]) {
      expect(problemsOf(withLink(link))).toEqual(["notifications.0.link"]);
    }
  });

  it("limits permission descriptions to 200 characters", () => {
    const permission = { name: "edit", title: text("Edit"), description: text("x".repeat(201)) };
    expect(problemsOf({ ...minimal, permissions: [permission] })).toEqual([
      "permissions.0.description.en",
      "permissions.0.description.de",
    ]);
  });

  it("rejects texts that are empty, too long or not plain", () => {
    for (const name of [text(" "), text("x".repeat(201)), text("<b>Notes</b>"), text("Notes\n")]) {
      expect(problemsOf({ ...minimal, name })).toEqual(["name.en", "name.de"]);
    }
    expect(problemsOf({ ...minimal, name: { ...text("Notes"), "not a tag": "x" } })).toEqual([
      "name.not a tag",
    ]);
  });

  it("accepts OAuth resources with {parameter} segments and literal paths", () => {
    const resources = [
      "/mcp",
      "/mcp/",
      "/mcp/{virtualServer}",
      "/servers/{server}/mcp",
      "/mcp/v1:read",
      "/.hidden",
    ];
    expect(validateManifest({ ...minimal, oauthResources: resources }).isOk).toBe(true);
  });

  it("rejects OAuth resources with braces outside a whole {parameter} segment", () => {
    for (const resource of [
      "mcp",
      "/mcp/{}",
      "/mcp/{1st}",
      "/mcp/x{name}",
      "/mcp/{name}x",
      "/mcp/{a/b}",
      "/mcp/}",
      "/mcp/..",
    ]) {
      expect(problemsOf({ ...minimal, oauthResources: [resource] })).toEqual(["oauthResources.0"]);
    }
  });

  it("rejects notification events that are not <slug>.<resource>.<event>", () => {
    for (const event of ["notes.note_created", "notes.Note.created", "notes", "notes.note.created.now"]) {
      const notification = { ...full.notifications[0], event };
      expect(problemsOf({ ...full, notifications: [notification] })).toEqual(["notifications.0.event"]);
    }
  });

  it("rejects a document larger than 256 KiB", () => {
    const schema = "x".repeat(MANIFEST_MAX_BYTES);
    expect(problemsOf({ ...minimal, schema })).toEqual([
      `the manifest is larger than ${MANIFEST_MAX_BYTES} bytes.`,
    ]);
  });

  it("rejects values that are not objects", () => {
    expect(problemsOf(null)).toHaveLength(1);
    expect(problemsOf("notes")).toHaveLength(1);
    expect(problemsOf(undefined)).toHaveLength(1);
  });
});

describe("the current format", () => {
  const current = {
    slug: "data-catalog",
    requiredPlatformVersion: "^3.2",
    name: text("gateway"),
    description: text("Serves MCP servers."),
    permissions: [{ name: "approve_servers", title: text("Approve servers"), description: text("Approve") }],
    schema: "definition data_catalog/server { relation tenant: tenant }",
    notifications: [
      { event: "data-catalog.server.approved", title: text("Approved"), body: text("{name} was approved.") },
    ],
    oauthResources: ["/v1/mcp/{virtualServer}"],
  };

  it("accepts a manifest with only the current members", () => {
    expect(validateManifest(current).isOk).toBe(true);
  });

  it("refuses a notification of another product's event and a broken placeholder", () => {
    const notification = { event: "wiki.page.published", title: text("Published"), body: text("{a b}") };
    expect(problemsOf({ ...current, notifications: [notification] })).toEqual([
      "notifications.0.event",
      "notifications.0.body.en",
      "notifications.0.body.de",
    ]);
  });

  it.each([
    ["manifestVersion", 1],
    ["id", "data-catalog"],
    ["eventPrefix", "data_catalog"],
    ["commands", []],
    ["apiRoutes", []],
    ["version", "1.4.0"],
    ["module", { entry: "/mf-manifest.json" }],
    ["navigation", []],
    ["slots", { offers: [], fills: [] }],
    ["events", ["data_catalog.server_registered"]],
  ])("refuses the dropped member %s", (member, value) => {
    expect(problemsOf({ ...current, [member]: value })).toEqual(["Unrecognized key"]);
  });

  it("refuses the earlier names of a permission and the dropped members of a notification", () => {
    const { title, ...permission } = current.permissions[0] ?? { title: text("") };
    expect(problemsOf({ ...current, permissions: [{ ...permission, label: title }] })).toEqual([
      "permissions.0.title",
      "permissions.0",
    ]);
    const notification = { ...current.notifications[0], fields: ["name"], link: "/servers" };
    expect(problemsOf({ ...current, notifications: [notification] })).toEqual(["notifications.0"]);
  });
});

describe("satisfiesVersionRange", () => {
  it.each([
    ["1.x", "1.0.0", true],
    ["1.x", "1.9.3", true],
    ["1.x", "2.0.0", false],
    ["^1.4", "1.4.0", true],
    ["^1.4", "1.12.1", true],
    ["^1.4", "1.3.9", false],
    ["^1.4", "2.0.0", false],
    ["^0.3", "0.3.7", true],
    ["^0.3", "0.4.0", false],
    ["^0.3", "0.2.0", false],
    ["1.x", "1.2.0-rc.1", false],
    ["^1.2", "1.2.0+build", false],
    ["0.x", "0.1.0", false],
    [">=1.0.0", "1.2.0", false],
  ])("%s with %s is %s", (range, version, expected) => {
    expect(satisfiesVersionRange(range, version)).toBe(expected);
  });
});

describe("names", () => {
  it("derives the namespace and the remote name from the slug", () => {
    expect(namespaceOf("data-catalog")).toBe("data_catalog");
    expect(remoteNameOf("data-catalog")).toBe("fundus_data_catalog");
  });

  it("tells normalized paths", () => {
    expect(isNormalizedPath("/")).toBe(true);
    expect(isNormalizedPath("/servers/s_1/tools")).toBe(true);
    expect(isNormalizedPath("/a/%2E%2E/b")).toBe(false);
    expect(isNormalizedPath("/a/%5cb")).toBe(false);
    // Unreserved characters have one spelling: `/%72eport` is `/report`.
    expect(isNormalizedPath("/%72eport")).toBe(false);
    expect(isNormalizedPath("/a%7Eb")).toBe(false);
    expect(isNormalizedPath("/a%20b/%C3%A4")).toBe(true);
  });
});

describe("defineManifest", () => {
  it("returns the manifest unchanged and keeps its literal types", () => {
    const manifest = defineManifest({ ...minimal, oauthResources: ["/mcp"] });
    expect(manifest).toEqual({ ...minimal, oauthResources: ["/mcp"] });
    expectTypeOf(manifest.slug).toEqualTypeOf<"notes">();
    expectTypeOf(manifest).toExtend<IFundusManifestSource>();
  });

  it("rejects members the schema does not know, at every depth", () => {
    // @ts-expect-error `apiRoutes` is no longer a member of the manifest
    defineManifest({ ...minimal, apiRoutes: [{ pathPrefix: "/admin", permission: "manage" }] });
    defineManifest({
      ...minimal,
      // @ts-expect-error `lable` is not a member of a permission
      permissions: [{ name: "edit", lable: text("Edit"), title: text("Edit"), description: text("Edit") }],
    });
    // @ts-expect-error a member that the schema knows must have its type
    const mistyped = defineManifest({ ...minimal, name: "Notes" });
    // At runtime the schema rejects all of them.
    expect(problemsOf(mistyped)).toEqual(["name"]);
  });

  it("types the validated manifest with every member present", () => {
    expectTypeOf<IFundusManifest["permissions"]>().toBeArray();
    expectTypeOf<IFundusManifest["notifications"][number]["event"]>().toEqualTypeOf<string>();
    expectTypeOf<IFundusManifest["name"]["de"]>().toEqualTypeOf<string>();
    expectTypeOf<undefined>().toExtend<IFundusManifestSource["oauthResources"]>();
  });

  it("takes the features that are off in demos from a constant, whose names stay literal types", () => {
    const demoFeatures = [
      { name: "import_files", title: { en: "Import files", de: "Dateien importieren" } },
      { name: "connect_calendar", title: { en: "Connect a calendar", de: "Kalender verbinden" } },
    ] as const;
    const manifest = defineManifest({ ...minimal, demoFeatures });
    expectTypeOf<(typeof manifest.demoFeatures)[number]["name"]>().toEqualTypeOf<
      "import_files" | "connect_calendar"
    >();
    expect(manifestSchema.parse(manifest).demoFeatures).toEqual(demoFeatures);
    // @ts-expect-error `label` is not a member of a feature
    defineManifest({ ...minimal, demoFeatures: [{ name: "a", title: text("A"), label: "x" }] });
  });
});
