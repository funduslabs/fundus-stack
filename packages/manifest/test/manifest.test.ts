import { describe, expect, expectTypeOf, it } from "vitest";
import {
  defineManifest,
  type FundusManifest,
  type FundusManifestInput,
  isNormalizedPath,
  type LocalizedText,
  manifestMaxBytes,
  manifestSchema,
  namespaceOf,
  remoteNameOf,
  satisfiesVersionRange,
  validateManifest,
} from "@fundusstack/manifest";

/** A localized text with the same words in both languages. */
function text(words: string): LocalizedText {
  return { en: words, de: words };
}

const minimal = {
  manifestVersion: 1,
  slug: "notes",
  name: { en: "Notes", de: "Notizen" },
  version: "1.2.0",
  requiredPlatformVersion: "1.x",
  eventPrefix: "note",
  module: { entry: "/mf-manifest.json" },
} as const;

const full = {
  ...minimal,
  description: { en: "Shared notes", de: "Geteilte Notizen", fr: "Notes partagées" },
  navigation: [
    { id: "notebooks", label: text("Notebooks"), path: "/notebooks", icon: "book" },
    {
      id: "settings",
      label: text("Settings"),
      path: "/settings",
      icon: "settings",
      permission: "manage_notes",
      children: [{ id: "general", label: text("General"), path: "/settings/general", icon: "cog" }],
    },
  ],
  commands: [
    {
      id: "create-notebook",
      label: { en: "Create notebook", de: "Notizbuch anlegen" },
      path: "/notebooks",
      action: "create",
      icon: "book",
      keywords: { en: "add new", de: "neu hinzufügen" },
      permission: "manage_notes",
    },
    { id: "archive", label: text("Archive"), path: "/archive", icon: "archive" },
  ],
  permissions: [
    { name: "manage_notes", title: text("Manage notes"), description: text("Create and delete notes") },
  ],
  schema: "definition notes/note {\n  relation tenant: tenant\n}",
  events: ["note.note_created", "note.note_shared"],
  notifications: [
    {
      event: "note.note_shared",
      fields: ["noteId", "count"],
      title: { en: "A note was shared", de: "Eine Notiz wurde geteilt" },
      body: { en: "Note {noteId} now has {count} readers.", de: "Notiz {noteId} hat {count} Leser." },
      link: "/notebooks/{noteId}",
    },
  ],
  apiRoutes: [
    { pathPrefix: "/admin", methods: ["POST"], permission: "manage_notes" },
    { pathPrefix: "/admin", methods: ["DELETE"], permission: "manage_notes" },
  ],
  oauthResources: ["/mcp", "/mcp/{virtualServer}"],
  slots: {
    offers: [{ id: "notes.note_detail.tabs", description: text("Tabs of a note") }],
    fills: [
      { slot: "wiki.page_detail.sidebar", expose: "./NoteLinks", targetVersion: "^2.1", order: 10 },
      { slot: "notes.note_detail.tabs", expose: "./History", label: text("History") },
    ],
  },
};

/** `count` navigation entries whose ids and paths start with `prefix`. */
function entries(count: number, prefix: string) {
  return Array.from({ length: count }, (_value, index) => ({
    id: `${prefix}${index}`,
    label: text("Entry"),
    path: `/${prefix}${index}`,
    icon: "dot",
  }));
}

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
      navigation: [],
      commands: [],
      permissions: [],
      schema: "",
      events: [],
      notifications: [],
      apiRoutes: [],
      oauthResources: [],
      slots: { offers: [], fills: [] },
    });
  });

  it("keeps a complete manifest", () => {
    expect(manifestSchema.parse(full)).toEqual(full);
  });

  it("rejects unknown members at every depth", () => {
    expect(problemsOf({ ...minimal, apiRoute: [] })).toEqual(["Unrecognized key"]);
    expect(problemsOf({ ...minimal, module: { entry: "/mf-manifest.json", name: "x" } })).toEqual(["module"]);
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
      manifestVersion: 2,
      slug: "Notes",
      name: { en: "Notes" },
      version: "1.2.0-beta.1",
      requiredPlatformVersion: "0.x",
      eventPrefix: "platform",
      module: { entry: "/remoteEntry.js" },
      permissions: [{ name: "use", title: text("Use"), description: text("Use") }],
      apiRoutes: [{ pathPrefix: "admin", methods: ["post"], permission: "Manage" }],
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
      "manifestVersion",
      "version",
      "eventPrefix",
      "module.entry",
      "apiRoutes.0.pathPrefix",
      "apiRoutes.0.methods.0",
      "apiRoutes.0.permission",
    ]);
    expect(result.error.message).toContain("permissions.0.name: use is implicit.");
  });

  it("checks the rules across members once every member is valid", () => {
    expect(
      problemsOf({
        ...full,
        events: ["note.note_created", "notes.note_created", "note.note_created"],
        navigation: [
          { id: "a", label: text("A"), path: "/a", icon: "a", permission: "edit" },
          { id: "a", label: text("A"), path: "/b", icon: "b" },
        ],
        apiRoutes: [
          { pathPrefix: "/admin", permission: "manage_notes" },
          { pathPrefix: "/admin", methods: ["GET"], permission: "use" },
        ],
        slots: {
          offers: [{ id: "wiki.page_detail.tabs", description: text("Tabs") }],
          fills: [{ slot: "platform.dashboard.cards", expose: "./Card", permission: "admin" }],
        },
        notifications: [
          { event: "note.note_deleted", fields: [], title: text("Deleted"), body: text("Deleted") },
        ],
      }),
    ).toEqual([
      "events.1",
      "events.2",
      "navigation.0.permission",
      "slots.fills.0.permission",
      "navigation.1.id",
      "apiRoutes.1",
      "slots.offers.0.id",
      "slots.fills.0.targetVersion",
      "notifications.0.event",
    ]);
  });

  it("allows at most 20 navigation entries, children included", () => {
    const navigation = [...entries(10, "a"), { ...entries(1, "p")[0], children: entries(9, "c") }];
    expect(validateManifest({ ...minimal, navigation }).isOk).toBe(true);
    expect(problemsOf({ ...minimal, navigation: [...navigation, ...entries(1, "z")] })).toEqual([
      "navigation",
    ]);
    const nested = [{ ...navigation[10], children: [{ ...entries(1, "x")[0], children: [] }] }];
    expect(problemsOf({ ...minimal, navigation: nested })).toEqual(["navigation.0.children.0"]);
  });

  it("checks commands: their format, declared permissions, unique ids and at most 20", () => {
    const command = { id: "c", label: text("C"), path: "/c", icon: "box" };
    expect(
      problemsOf({
        ...minimal,
        commands: [
          { ...command, action: "Create" },
          { ...command, path: "/c?action=create" },
        ],
      }),
    ).toEqual(["commands.0.action", "commands.1.path"]);
    expect(problemsOf({ ...minimal, commands: [{ ...command, permission: "edit" }, command] })).toEqual([
      "commands.0.permission",
      "commands.1.id",
    ]);
    const many = Array.from({ length: 21 }, (_value, index) => ({ ...command, id: `c${index}` }));
    expect(validateManifest({ ...minimal, commands: many.slice(1) }).isOk).toBe(true);
    expect(problemsOf({ ...minimal, commands: many })).toEqual(["commands"]);
  });

  it("checks the placeholders of notification templates", () => {
    const notification = full.notifications[0];
    const withTemplate = (template: Record<string, unknown>) => ({
      ...full,
      notifications: [{ ...notification, ...template }],
    });
    expect(problemsOf(withTemplate({ title: text("Shared by {userId}") }))).toEqual([
      "notifications.0.title.en",
      "notifications.0.title.de",
    ]);
    expect(problemsOf(withTemplate({ body: { en: "{noteId", de: "Notiz {noteId}" } }))).toEqual([
      "notifications.0.body.en",
    ]);
    expect(problemsOf(withTemplate({ fields: ["noteId", "count", "noteId"] }))).toEqual([
      "notifications.0.fields.2",
    ]);
    for (const link of [
      "/notebooks/x{noteId}",
      "/notebooks/{other}",
      "notebooks",
      "/notebooks/../x",
      "/a?b",
    ]) {
      expect(problemsOf(withTemplate({ link }))).toEqual(["notifications.0.link"]);
    }
  });

  it("limits permission descriptions to 200 characters", () => {
    const permission = { name: "edit", label: text("Edit"), description: text("x".repeat(201)) };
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

  it("rejects paths that are not normalized", () => {
    for (const path of [
      "notes",
      "/a//b",
      "/a/./b",
      "/a/../b",
      "/a\\b",
      "/a%2Fb",
      "/a%2eb",
      "/a?b",
      "/a#b",
      "/admin%3Asettings",
      "/a b",
    ]) {
      expect(problemsOf({ ...minimal, apiRoutes: [{ pathPrefix: path, permission: "use" }] })).toEqual([
        "apiRoutes.0.pathPrefix",
      ]);
    }
    expect(problemsOf({ ...minimal, apiRoutes: [{ pathPrefix: "/admin/", permission: "use" }] })).toEqual([
      "apiRoutes.0.pathPrefix",
    ]);
    expect(validateManifest({ ...minimal, apiRoutes: [{ pathPrefix: "/", permission: "use" }] }).isOk).toBe(
      true,
    );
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

  it("rejects event types that do not follow G-0014", () => {
    for (const type of ["note.created", "note.Note_created", "note", "note.note.created"]) {
      expect(problemsOf({ ...minimal, events: [type] })).toEqual(["events.0"]);
    }
  });

  it("rejects a document larger than 256 KiB", () => {
    const schema = "x".repeat(manifestMaxBytes);
    expect(problemsOf({ ...minimal, schema })).toEqual([
      `the manifest is larger than ${manifestMaxBytes} bytes.`,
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
    slug: "mcp-gateway",
    requiredPlatformVersion: "^3.2",
    name: text("MCP gateway"),
    description: text("Serves MCP servers."),
    permissions: [{ name: "approve_servers", title: text("Approve servers"), description: text("Approve") }],
    schema: "definition mcp_gateway/server { relation tenant: tenant }",
    notifications: [
      { event: "mcp-gateway.server.approved", title: text("Approved"), body: text("{name} was approved.") },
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

  it("reads the member names of the earlier format", () => {
    const { slug, permissions, ...rest } = current;
    const earlier = {
      ...rest,
      id: slug,
      permissions: permissions.map(({ title, ...permission }) => ({ ...permission, label: title })),
    };
    const result = validateManifest(earlier);
    expect(result.isOk && result.value).toMatchObject({ slug, permissions });
  });

  it("refuses a member that is named both ways", () => {
    expect(validateManifest({ ...current, id: "mcp-gateway" }).isOk).toBe(false);
    const permission = { ...current.permissions[0], label: text("Approve") };
    expect(validateManifest({ ...current, permissions: [permission] }).isOk).toBe(false);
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
    expect(namespaceOf("mcp-gateway")).toBe("mcp_gateway");
    expect(remoteNameOf("mcp-gateway")).toBe("fundus_mcp_gateway");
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
    const manifest = defineManifest({ ...minimal, events: ["note.note_created"] });
    expect(manifest).toEqual({ ...minimal, events: ["note.note_created"] });
    expectTypeOf(manifest.slug).toEqualTypeOf<"notes">();
    expectTypeOf(manifest).toExtend<FundusManifestInput>();
  });

  it("rejects members the schema does not know, at every depth", () => {
    // @ts-expect-error `routes` is not a member of the manifest
    defineManifest({ ...minimal, routes: [{ pathPrefix: "/admin", permission: "manage" }] });
    defineManifest({
      ...minimal,
      // @ts-expect-error `lable` is not a member of a permission
      permissions: [{ name: "edit", lable: text("Edit"), label: text("Edit"), description: text("Edit") }],
    });
    // @ts-expect-error a member that the schema knows must have its type
    const mistyped = defineManifest({ ...minimal, name: "Notes" });
    // At runtime the schema rejects all of them.
    expect(problemsOf(mistyped)).toEqual(["name"]);
  });

  it("types the validated manifest with every member present", () => {
    expectTypeOf<FundusManifest["permissions"]>().toBeArray();
    expectTypeOf<FundusManifest["slots"]["fills"][number]["targetVersion"]>().toEqualTypeOf<
      string | undefined
    >();
    expectTypeOf<FundusManifest["name"]["de"]>().toEqualTypeOf<string>();
    expectTypeOf<undefined>().toExtend<FundusManifestInput["navigation"]>();
  });
});
