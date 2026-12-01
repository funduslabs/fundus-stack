import { describe, expect, expectTypeOf, it } from "vitest";
import {
  defineManifest,
  type FundusManifest,
  type FundusManifestInput,
  manifestSchema,
  validateManifest,
} from "./index.ts";

const minimal = { id: "notes", name: "Notes", version: "1.2.0" };

const full = {
  id: "notes",
  name: "Notes",
  description: "Shared notes",
  version: "1.2.0",
  requiredPlatformVersion: "1.x",
  permissions: [{ name: "manage_notes", label: "Manage notes", description: "Create and delete notes" }],
  schema: "definition notes/note {\n  relation tenant: tenant\n}",
  events: ["notes.note_created"],
  routes: [{ pathPrefix: "/admin", methods: ["POST"], permission: "manage_notes" }],
  oauthResources: ["/mcp"],
};

/** The problems of a manifest that must be invalid. */
function problemsOf(value: unknown): unknown {
  const result = validateManifest(value);
  if (result.ok) throw new Error("expected an invalid manifest");
  return result.error.details?.["problems"];
}

describe("manifestSchema", () => {
  it("applies the defaults of every optional member", () => {
    expect(manifestSchema.parse(minimal)).toEqual({
      ...minimal,
      description: "",
      permissions: [],
      schema: "",
      events: [],
      routes: [],
      oauthResources: [],
    });
  });

  it("keeps a complete manifest and drops unknown members", () => {
    expect(manifestSchema.parse({ ...full, navigation: [] })).toEqual(full);
  });
});

describe("validateManifest", () => {
  it("returns the manifest with defaults", () => {
    const result = validateManifest(full);
    expect(result).toEqual({ ok: true, value: full });
  });

  it("lists every problem with its location", () => {
    const result = validateManifest({
      id: "",
      name: "Notes",
      version: "1",
      requiredPlatformVersion: "1.2",
      permissions: [{ name: "use", label: "Use" }],
      routes: [{ pathPrefix: "admin", permission: "Manage" }],
      oauthResources: ["mcp"],
    });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("invalid_manifest");
    expect(result.error.status).toBe(422);
    const problems = result.error.details?.["problems"] as string[];
    expect(problems.map((problem) => problem.split(":")[0])).toEqual([
      "id",
      "requiredPlatformVersion",
      "permissions.0.name",
      "routes.0.pathPrefix",
      "routes.0.permission",
      "oauthResources.0",
    ]);
    expect(result.error.message).toContain("permissions.0.name: use is implicit.");
  });

  it("rejects permission names that are not snake_case", () => {
    expect(problemsOf({ ...minimal, permissions: [{ name: "Edit", label: "Edit" }] })).toHaveLength(1);
  });

  it("accepts OAuth resources with {parameter} segments", () => {
    const resources = [
      "/mcp",
      "/mcp/{virtualServer}",
      "/servers/{server}/mcp",
      "/v1.2/a_b~c-d",
      "/mcp/v1:read",
      "/.well-known-ish",
    ];
    expect(validateManifest({ ...minimal, oauthResources: resources }).ok).toBe(true);
  });

  it("rejects OAuth resources with empty, dot or malformed segments", () => {
    for (const resource of [
      "/",
      "/mcp/",
      "//mcp",
      "/mcp/.",
      "/mcp/..",
      "/mcp/{}",
      "/mcp/{1st}",
      "/mcp/x{name}",
      "/mcp/a b",
    ]) {
      expect(problemsOf({ ...minimal, oauthResources: [resource] })).toHaveLength(1);
    }
  });

  it("rejects values that are not objects", () => {
    expect(problemsOf(null)).toHaveLength(1);
    expect(problemsOf("notes")).toHaveLength(1);
  });
});

describe("defineManifest", () => {
  it("returns the manifest unchanged and keeps its literal types", () => {
    const manifest = defineManifest({
      id: "notes",
      name: "Notes",
      version: "1.2.0",
      events: ["notes.note_created"],
    });
    expect(manifest).toEqual({ ...minimal, events: ["notes.note_created"] });
    expectTypeOf(manifest.id).toEqualTypeOf<"notes">();
    expectTypeOf(manifest).toExtend<FundusManifestInput>();
  });

  it("rejects members the schema does not know, at every depth", () => {
    const misspelled = defineManifest({
      ...minimal,
      // @ts-expect-error `route` is not a member of the manifest
      route: [{ pathPrefix: "/admin", permission: "manage" }],
    });
    // At runtime the schema would silently drop it.
    expect(validateManifest(misspelled)).toMatchObject({ ok: true, value: { routes: [] } });
    // @ts-expect-error `lable` is not a member of a permission
    defineManifest({ ...minimal, permissions: [{ name: "edit", lable: "Edit" }] });
    // @ts-expect-error a member that the schema knows must have its type
    defineManifest({ ...minimal, events: "notes.note_created" });
  });

  it("types the validated manifest with every member present", () => {
    expectTypeOf<FundusManifest["permissions"]>().toBeArray();
    expectTypeOf<FundusManifest["permissions"][number]["description"]>().toEqualTypeOf<string>();
    expectTypeOf<FundusManifestInput["permissions"]>().toExtend<unknown[] | undefined>();
    expectTypeOf<undefined>().toExtend<FundusManifestInput["permissions"]>();
  });
});
