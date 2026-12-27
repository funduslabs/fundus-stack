import { describe, expect, it } from "vitest";
import {
  composeSchema,
  schemaFragmentProblemOf,
  type ISchemaPermission,
} from "@fundusstack/server-sdk/spicedb";

/** The platform permissions the base schema refers to, and one of a product. */
const permissions: ISchemaPermission[] = [
  { id: "platform.view_directory", namespace: "platform" },
  { id: "platform.manage_users", namespace: "platform" },
  { id: "platform.manage_service_accounts", namespace: "platform" },
  { id: "platform.manage_teams", namespace: "platform" },
  { id: "platform.view_access", namespace: "platform" },
  { id: "platform.manage_secrets", namespace: "platform" },
  { id: "notes.use", namespace: "notes" },
];

/** A fragment that follows every rule. */
const notebook = [
  "/** A notebook. */",
  "definition notes/notebook {",
  "  relation tenant: tenant",
  "  relation owner: user | service_account",
  "  relation reader: user | team#member",
  "  // Readers and owners, while the tenant uses notes.",
  "  permission read = (owner + reader) & tenant->notes_use & tenant->member",
  "  permission edit = owner & tenant->member",
  "}",
].join("\n");

/** The notebook with one line replaced. */
function notebookWith(line: string, replacement: string): string {
  return notebook.replace(line, replacement);
}

describe("composeSchema", () => {
  it("names the permissions of a slug with a hyphen as SpiceDB allows", () => {
    const schema = composeSchema({
      permissions: [{ id: "data-catalog.use", namespace: "data-catalog" }, ...permissions],
      products: [{ namespace: "data_catalog", fragment: "" }],
    });
    expect(schema).toContain(
      "permission data_catalog_use = (owner + assigned_data_catalog_use + role->grants_data_catalog_use) & member & enabled_data_catalog->principal",
    );
  });

  it("writes one tenant permission per catalogue permission, gated by enablement for products", () => {
    const schema = composeSchema({ permissions, products: [{ namespace: "notes", fragment: notebook }] });
    expect(schema).toContain(
      "permission platform_manage_users = (owner + assigned_platform_manage_users + role->grants_platform_manage_users) & member\n",
    );
    expect(schema).toContain(
      "permission notes_use = (owner + assigned_notes_use + role->grants_notes_use) & member & enabled_notes->principal",
    );
    expect(schema).toContain("relation enabled_notes: product");
    expect(schema).toContain("relation notes_use: user:* | service_account:*");
    expect(schema).toContain("permission grants_notes_use = notes_use & assignee");
  });

  it("lets only users hold a people-only permission of a product", () => {
    const schema = composeSchema({
      permissions: [...permissions, { id: "notes.reveal", namespace: "notes", isPeopleOnly: true }],
      products: [{ namespace: "notes", fragment: "" }],
    });
    expect(schema).toContain("relation assigned_notes_reveal: user\n");
    expect(schema).toContain("relation notes_reveal: user:*\n");
    expect(schema).toContain(
      "permission notes_reveal = (owner + assigned_notes_reveal + role->grants_notes_reveal) & member & enabled_notes->person\n",
    );
    expect(schema).toContain(
      "relation assigned_notes_use: user | service_account | team#member | team#all_members\n",
    );
    expect(schema).toMatch(/definition product \{[^}]*relation person: user:\*\n/u);
  });

  it("gives the operators of the installation the permission operator on the installation", () => {
    const schema = composeSchema({ permissions: [], products: [] });
    expect(schema).toMatch(
      /definition installation \{[^}]*relation member: operator[^}]*permission operator = member/u,
    );
  });

  it("lets only a service account manage the demos and fill one", () => {
    const schema = composeSchema({ permissions, products: [] });
    expect(schema).toMatch(
      /definition installation \{[^}]*relation demo_manager: service_account\n[^}]*permission manage_demos = demo_manager\n/u,
    );
    expect(schema).toContain("relation filler: service_account\n");
    expect(schema).toContain("permission fill = filler\n");
  });

  it("gives only services the permissions of services, which no role or assignment holds", () => {
    const schema = composeSchema({ permissions, products: [] });
    expect(schema).toContain("relation service: service_account\n");
    expect(schema).toContain("permission platform_write_relationships = service + event_publisher\n");
    expect(schema).toContain("relation event_publisher: service_account\n");
    expect(schema).toContain("permission platform_publish_events = service + event_publisher\n");
    expect(schema).toContain(
      "permission platform_check_access = platform_view_access + (service & member) + (event_publisher & member)\n",
    );
    expect(schema).toContain(
      "permission platform_read_relationships = platform_view_access + service + event_publisher\n",
    );
    expect(schema).not.toContain("assigned_platform_write_relationships");
    expect(schema).toMatch(/definition product_namespace \{[^}]*relation writer: service_account/u);
  });

  it("holds the permissions of customer services as data, for owners, assignees and the assignees of roles", () => {
    const schema = composeSchema({ permissions, products: [] });
    expect(schema).toMatch(
      /definition customer_permission \{[^}]*relation tenant: tenant[^}]*relation assignee: user \| service_account \| team#member \| team#all_members[^}]*relation role: role[^}]*permission held = \(tenant->owner \+ assignee \+ role->assignee\) & tenant->member/u,
    );
  });

  it("gives the resources of customer services owners, editors, viewers and a parent to inherit from", () => {
    const schema = composeSchema({ permissions, products: [] });
    expect(schema).toContain("permission manage = (owner + parent->manage) & tenant->member\n");
    expect(schema).toContain("permission edit = (owner + editor + parent->edit) & tenant->member\n");
    expect(schema).toContain("permission view = (owner + editor + viewer + parent->view) & tenant->member\n");
    expect(schema).toMatch(/definition customer_resource \{[^}]*relation parent: customer_resource/u);
  });

  it("gives rights on the folders of the secret store that reach everything below, and values only to people", () => {
    const schema = composeSchema({ permissions, products: [] });
    expect(schema).toMatch(/definition secrets\/folder \{[^}]*relation parent: secrets\/folder/u);
    expect(schema).toContain("relation revealer: user | team#member | team#all_members\n");
    expect(schema).toContain("permission reveal = (revealer + parent->reveal) & person & tenant->member\n");
    expect(schema).toContain(
      "permission write = (writer + parent->write + tenant->platform_manage_secrets) & tenant->member\n",
    );
    expect(schema).toMatch(
      /definition secrets\/secret \{[^}]*relation folder: secrets\/folder[^}]*permission reveal = folder->reveal & tenant->member/u,
    );
  });

  it("lets only a service of the tenant resolve a secret, through a binding to its service account", () => {
    const schema = composeSchema({ permissions, products: [] });
    expect(schema).toMatch(/definition secrets\/binding \{[^}]*relation consumer: service_account\n/u);
    expect(schema).toContain(
      "permission resolve = consumer & (tenant->service + tenant->event_publisher) & tenant->member\n",
    );
  });

  it("lets a delegate act for its delegator only while both are members, until it expires", () => {
    const schema = composeSchema({ permissions, products: [] });
    expect(schema.startsWith("use expiration\n")).toBe(true);
    expect(schema).toContain("relation delegate: service_account with expiration\n");
    expect(schema).toContain("permission act = delegate & tenant->member\n");
    expect(schema).toContain("permission delegator_active = delegator & tenant->member\n");
    expect(schema).toContain("permission reach = receiver\n");
  });

  it("appends the products' fragments after the base schema and skips empty ones", () => {
    const schema = composeSchema({
      permissions,
      products: [
        { namespace: "notes", fragment: `\n${notebook}\n` },
        { namespace: "wiki", fragment: "  " },
      ],
    });
    expect(schema.endsWith(`\n\n${notebook}`)).toBe(true);
    expect(schema).toContain("relation enabled_wiki: product");
    for (const definition of [
      "tenant",
      "role",
      "user",
      "service_account",
      "team",
      "product",
      "operator",
      "installation",
      "product_namespace",
      "delegation",
    ]) {
      expect(schema).toMatch(new RegExp(`definition ${definition} \\{`, "u"));
    }
  });
});

describe("schemaFragmentProblemOf", () => {
  it.each([
    ["spread over several lines", "  permission edit = (owner +\n    reader) &\n    tenant->member"],
    ["typed, with spaces around the arrow", "  permission edit: user = owner & tenant -> member"],
    ["after a semicolon", "  relation editor: user | user:*; permission edit = editor & tenant->member"],
  ])("accepts a permission %s", (_case, replacement) => {
    const fragment = notebookWith("  permission edit = owner & tenant->member", replacement);
    expect(schemaFragmentProblemOf({ namespace: "notes", fragment })).toBeUndefined();
  });

  it("accepts Windows line ends and semicolons between blocks", () => {
    const fragment = `${notebook};\n${notebook.replaceAll("notebook", "folder")};`.replaceAll("\n", "\r\n");
    expect(schemaFragmentProblemOf({ namespace: "notes", fragment })).toBeUndefined();
  });

  it("accepts a fragment that follows the rules, and an empty one", () => {
    expect(schemaFragmentProblemOf({ namespace: "notes", fragment: notebook })).toBeUndefined();
    expect(schemaFragmentProblemOf({ namespace: "notes", fragment: "\n" })).toBeUndefined();
    expect(
      schemaFragmentProblemOf({
        namespace: "notes",
        fragment: `caveat notes/during(now timestamp, until timestamp) {\n  now < until\n}\n${notebook}`,
      }),
    ).toBeUndefined();
  });

  it.each([
    [
      "a definition outside the namespace",
      notebook.replace("notes/notebook", "wiki/page"),
      "the definition wiki/page is outside notes/",
    ],
    [
      "a definition without namespace",
      notebook.replace("notes/notebook", "notebook"),
      "the definition notebook is outside notes/",
    ],
    [
      "a definition of the base schema",
      notebook.replace("notes/notebook", "tenant"),
      "the definition tenant is outside notes/",
    ],
    [
      "a caveat outside the namespace",
      "caveat during(now timestamp) {\n  true\n}",
      "the caveat during is outside notes/",
    ],
    [
      "no relation tenant",
      notebookWith("  relation tenant: tenant", ""),
      "the definition notes/notebook has no relation tenant",
    ],
    [
      "a relation tenant that admits other subjects",
      notebookWith("  relation tenant: tenant", "  relation tenant: tenant | user"),
      "the definition notes/notebook has no relation tenant",
    ],
    [
      "a permission without the tenant gate",
      notebookWith("  permission edit = owner & tenant->member", "  permission edit = owner"),
      "the permission edit of notes/notebook does not end with & tenant->member",
    ],
    [
      "a union past the tenant gate",
      notebookWith(
        "  permission edit = owner & tenant->member",
        "  permission edit = owner + reader & tenant->member",
      ),
      "the permission edit of notes/notebook does not end with & tenant->member",
    ],
    [
      "an exclusion past the tenant gate",
      notebookWith(
        "  permission edit = owner & tenant->member",
        "  permission edit = owner - reader & tenant->member",
      ),
      "the permission edit of notes/notebook does not end with & tenant->member",
    ],
    [
      "a gate inside parentheses only",
      notebookWith(
        "  permission edit = owner & tenant->member",
        "  permission edit = (owner & tenant->member) + reader",
      ),
      "the permission edit of notes/notebook does not end with & tenant->member",
    ],
    [
      "a permission without the gate after a semicolon",
      notebookWith(
        "  relation reader: user | team#member",
        "  relation reader: user | team#member; permission peek = reader",
      ),
      "the permission peek of notes/notebook does not end with & tenant->member",
    ],
    [
      "a permission that SpiceDB ends at the line before the gate",
      notebookWith(
        "  permission edit = owner & tenant->member",
        "  permission edit = owner\n    & tenant->member",
      ),
      "the permission edit of notes/notebook does not end with & tenant->member",
    ],
    [
      "braces in a caveat that would hide a definition",
      'caveat notes/opening(value string) { value == "{" }\ndefinition wiki/page {}\ncaveat notes/closing(value string) { value == "}" }',
      "its SpiceDB schema cannot be read",
    ],
    [
      "a comment marker in a string that would hide a definition",
      'caveat notes/a(v string) { v == "/*" }\ndefinition wiki/page {}\ncaveat notes/b(v string) { v == "*/" }',
      "its SpiceDB schema cannot be read",
    ],
    [
      "nested braces in a caveat",
      "caveat notes/a(v map<string, int>) { v == {1: 2} }",
      "its SpiceDB schema cannot be read",
    ],
    [
      "a carriage return that ends a comment for SpiceDB",
      "// note\rdefinition wiki/page {\n  relation tenant: tenant\n}",
      "its SpiceDB schema cannot be read",
    ],
    ["text outside a definition", `use expiration\n${notebook}`, "its SpiceDB schema cannot be read"],
    ["an unclosed definition", notebook.replace(/\}$/u, ""), "its SpiceDB schema cannot be read"],
    [
      "a statement after a relation that is no relation or permission",
      notebookWith(
        "  relation reader: user | team#member",
        "  relation reader: user | team#member\n  reader everyone",
      ),
      "its SpiceDB schema cannot be read",
    ],
    [
      "a statement that is no relation or permission",
      notebookWith("  permission edit = owner & tenant->member", "  edit owner"),
      "its SpiceDB schema cannot be read",
    ],
  ])("refuses %s", (_case, fragment, problem) => {
    expect(schemaFragmentProblemOf({ namespace: "notes", fragment })).toBe(problem);
  });
});
