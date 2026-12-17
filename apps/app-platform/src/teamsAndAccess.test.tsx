import type { PlatformFetch } from "@fundusstack/module-sdk";
import { createPlatformFetch } from "@fundusstack/module-sdk/host";
import { createPlatformClient, moduleFetch } from "@fundusstack/platform-sdk";
import { PlatformClientProvider } from "@fundusstack/platform-sdk/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { IHostSession } from "./interfaces/IHostSession.ts";
import { HostProvider } from "./providers/HostProvider.tsx";
import { createHostI18n } from "./services/createHostI18n.ts";
import { createHostRouter } from "./services/createHostRouter.ts";

afterEach(cleanup);

/** Every permission of the fake catalogue. */
const CATALOGUE = [
  { id: "platform.view_directory", name: "View the directory", namespace: "platform" },
  { id: "platform.manage_teams", name: "Manage teams", namespace: "platform" },
  { id: "platform.view_access", name: "View access", namespace: "platform" },
  { id: "platform.manage_access", name: "Manage access", namespace: "platform" },
  { id: "mcp-gateway.use", name: "Use MCP Gateway", namespace: "mcp-gateway" },
] as const;

/** An admin who may do everything on these screens but hold no gateway permission. */
const ADMIN = [
  "platform.view_directory",
  "platform.manage_teams",
  "platform.view_access",
  "platform.manage_access",
];

interface FakeTeam {
  id: string;
  name: string;
  description: string;
  parentId: string | null;
  version: number;
}

/** A request the fake platform received. */
interface Received {
  readonly method: string;
  readonly path: string;
  readonly headers: Headers;
  readonly body: unknown;
}

/** A JSON:API answer. */
const jsonApi = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/vnd.api+json", ...headers },
  });
/** A JSON:API error answer. */
const refuse = (status: number, code: string, detail: string) =>
  jsonApi({ errors: [{ status: String(status), code, detail }] }, status);

/**
 * An in-memory platform API for the organisation screens: teams with
 * subteams, members, direct roles and permissions of teams, users, the
 * permission catalogue and the built-in roles. Giving a permission the
 * caller does not hold is refused as the platform does (no escalation).
 */
function fakePlatform(held: readonly string[]) {
  const teams: FakeTeam[] = [
    {
      id: "01900000-0003-7656-8e67-000000000000",
      name: "Engineering",
      description: "Builds things",
      parentId: null,
      version: 1,
    },
    {
      id: "01900000-0003-7776-8562-000000000000",
      name: "Web",
      description: "",
      parentId: "01900000-0003-7656-8e67-000000000000",
      version: 1,
    },
  ];
  const users = [
    { id: "01900000-0000-7616-8461-000000000000", displayName: "Ada", email: "ada@example.com" },
    { id: "01900000-0000-7626-8f62-000000000000", displayName: "Bob", email: "bob@example.com" },
  ];
  const members = new Map<string, { type: string; id: string }[]>([
    ["01900000-0003-7656-8e67-000000000000", []],
    ["01900000-0003-7776-8562-000000000000", []],
  ]);
  const access = new Map<string, { type: string; id: string; meta: { includeSubteams: boolean } }[]>();
  const roleIdOf = {
    owner: "01900000-0002-76f7-876e-657200000000",
    admin: "01900000-0002-7616-846d-696e00000000",
    member: "01900000-0002-76d6-856d-626572000000",
  } as const;
  const roles = (["owner", "admin", "member"] as const).map((builtIn) => ({
    id: roleIdOf[builtIn],
    name: builtIn[0]?.toUpperCase() + builtIn.slice(1),
    builtIn,
    permissionIds: builtIn === "admin" ? ["platform.view_directory"] : [],
    version: 1,
  }));
  const roleResource = (role: (typeof roles)[number]) => ({
    type: "roles",
    id: role.id,
    attributes: { name: role.name, builtIn: role.builtIn },
    relationships: { permissions: { data: role.permissionIds.map((id) => ({ type: "permissions", id })) } },
  });
  const received: Received[] = [];
  const teamResource = (team: FakeTeam) => ({
    type: "teams",
    id: team.id,
    attributes: { name: team.name, description: team.description, managedBy: null },
    relationships: { parent: { data: team.parentId === null ? null : { type: "teams", id: team.parentId } } },
  });
  const etagOf = (team: FakeTeam) => `"${team.id}-${team.version}"`;

  async function send(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname.replace("/api/platform/v1/organization", "");
    const text = request.method === "GET" ? "" : await request.text();
    const body: unknown = text === "" ? undefined : JSON.parse(text);
    received.push({ method: request.method, path, headers: request.headers, body });
    const query = url.searchParams;
    const segments = path.split("/").filter(Boolean);
    if (request.method === "GET" && path === "/teams") {
      const parent = query.get("filter[parent]");
      const search = query.get("filter[search]");
      const ids = query.get("filter[id]")?.split(",");
      const listed = teams.filter(
        (team) =>
          (parent === null || (parent === "null" ? team.parentId === null : team.parentId === parent)) &&
          (search === null || team.name.toLowerCase().includes(search.toLowerCase())) &&
          (ids === undefined || ids.includes(team.id)),
      );
      return jsonApi({ data: listed.map(teamResource), links: {} });
    }
    if (request.method === "POST" && path === "/teams") {
      const data = (
        body as {
          data: {
            attributes: { name: string; description: string };
            relationships?: { parent: { data: { id: string } } };
          };
        }
      ).data;
      const team: FakeTeam = {
        id: `01900000-0003-73${teams.length + 1}0-8000-000000000000`,
        name: data.attributes.name,
        description: data.attributes.description,
        parentId: data.relationships?.parent.data.id ?? null,
        version: 1,
      };
      teams.push(team);
      members.set(team.id, []);
      return jsonApi({ data: teamResource(team) }, 201, { etag: etagOf(team) });
    }
    if (segments[0] === "teams" && segments.length === 2) {
      const team = teams.find((candidate) => candidate.id === segments[1]);
      if (team === undefined) return refuse(404, "not_found", "No such team.");
      if (request.method === "GET") return jsonApi({ data: teamResource(team) }, 200, { etag: etagOf(team) });
      if (request.headers.get("if-match") !== etagOf(team))
        return refuse(412, "precondition_failed", "Changed.");
      if (request.method === "PATCH") {
        Object.assign(team, (body as { data: { attributes: Partial<FakeTeam> } }).data.attributes);
        team.version += 1;
        return jsonApi({ data: teamResource(team) }, 200, { etag: etagOf(team) });
      }
      teams.splice(teams.indexOf(team), 1);
      return new Response(null, { status: 204 });
    }
    if (segments[0] === "teams" && segments[2] === "relationships") {
      const teamId = segments[1] ?? "";
      const relation = segments[3];
      const entries =
        (body as { data?: { type: string; id: string; meta?: { includeSubteams?: boolean } }[] } | undefined)
          ?.data ?? [];
      if (relation === "members") {
        const list = members.get(teamId) ?? [];
        if (request.method === "GET") return jsonApi({ data: list, links: {} });
        if (request.method === "POST") list.push(...entries.map(({ type, id }) => ({ type, id })));
        else
          members.set(
            teamId,
            list.filter((member) => !entries.some((entry) => entry.id === member.id)),
          );
        return new Response(null, { status: 204 });
      }
      const key = `${teamId}:${relation}`;
      const list = access.get(key) ?? [];
      if (request.method === "GET") return jsonApi({ data: list });
      if (request.method === "POST") {
        const notHeld = entries.find((entry) => entry.type === "permissions" && !held.includes(entry.id));
        if (notHeld !== undefined)
          return refuse(403, "permission_not_held", `You do not hold ${notHeld.id}.`);
        list.push(
          ...entries.map(({ type, id, meta }) => ({
            type,
            id,
            meta: { includeSubteams: meta?.includeSubteams === true },
          })),
        );
      } else {
        access.set(
          key,
          list.filter((entry) => !entries.some((removed) => removed.id === entry.id)),
        );
        return new Response(null, { status: 204 });
      }
      access.set(key, list);
      return new Response(null, { status: 204 });
    }
    if (request.method === "GET" && path === "/users") {
      const ids = query.get("filter[id]")?.split(",");
      const search = query.get("filter[search]");
      const listed = users.filter(
        (user) =>
          (ids === undefined || ids.includes(user.id)) &&
          (search === null || user.displayName.toLowerCase().includes(search.toLowerCase())),
      );
      return jsonApi({
        data: listed.map(({ id, ...attributes }) => ({
          type: "users",
          id,
          attributes: { ...attributes, status: "active" },
        })),
        links: {},
      });
    }
    if (request.method === "GET" && path === "/service-accounts") return jsonApi({ data: [], links: {} });
    if (request.method === "GET" && path === "/permissions") {
      return jsonApi({
        data: CATALOGUE.map(({ id, ...attributes }) => ({ type: "permissions", id, attributes })),
        links: {},
      });
    }
    if (request.method === "GET" && path === "/roles") {
      return jsonApi({ data: roles.map(roleResource), links: {} });
    }
    if (segments[0] === "roles" && segments.length === 2) {
      const role = roles.find((candidate) => candidate.id === segments[1]);
      if (role === undefined) return refuse(404, "not_found", "No such role.");
      if (request.method === "GET")
        return jsonApi({ data: roleResource(role) }, 200, { etag: `"${role.id}-${role.version}"` });
      if (request.headers.get("if-match") !== `"${role.id}-${role.version}"`) {
        return refuse(412, "precondition_failed", "Changed.");
      }
      const update = (body as { data: { relationships?: { permissions: { data: { id: string }[] } } } }).data;
      if (update.relationships !== undefined)
        role.permissionIds = update.relationships.permissions.data.map(({ id }) => id);
      role.version += 1;
      return jsonApi({ data: roleResource(role) }, 200, { etag: `"${role.id}-${role.version}"` });
    }
    if (request.method === "GET" && segments[0] === "permissions" && segments.length === 2) {
      const permission = CATALOGUE.find((candidate) => candidate.id === segments[1]);
      if (permission === undefined) return refuse(404, "not_found", "No such permission.");
      const { id, ...attributes } = permission;
      return jsonApi({ data: { type: "permissions", id, attributes } });
    }
    if (request.method === "GET" && segments[0] === "permissions" && segments[3] === "assignees") {
      const assignees = [...access]
        .filter(
          ([key, list]) => key.endsWith(":permissions") && list.some((entry) => entry.id === segments[1]),
        )
        .map(([key, list]) => ({
          type: "teams",
          id: key.split(":")[0],
          meta: {
            includeSubteams: list.find((entry) => entry.id === segments[1])?.meta.includeSubteams === true,
          },
        }));
      return jsonApi({ data: assignees, links: {} });
    }
    return refuse(404, "not_found", `No fake for ${request.method} ${path}.`);
  }
  return { send, received, teams, members, access, roles };
}

/** Renders the console at `path` for a user with `permissions`, against a fake platform. */
async function renderConsole(input: {
  path: string;
  permissions: readonly string[];
  language?: "en" | "de";
}) {
  const platform = fakePlatform(input.permissions);
  const session: IHostSession = {
    principal: { id: "01900000-0000-7616-8461-000000000000", type: "user", displayName: "Ada" },
    tenant: { id: "01900000-0001-7310-8000-000000000000", name: "Kestrel Logistics" },
    permissions: input.permissions,
    language: input.language ?? "en",
  };
  const fetch: PlatformFetch = createPlatformFetch({ send: platform.send, language: session.language });
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const history = createMemoryHistory({ initialEntries: [input.path] });
  const { router } = createHostRouter({ queryClient, history });
  const client = createPlatformClient({ platformUrl: location.origin, transport: moduleFetch(fetch) });
  await act(async () => {
    render(
      <HostProvider
        value={{
          session,
          modules: [],
          i18n: createHostI18n(session.language),
          preferences: { language: session.language, theme: "system" },
          setPreferences: () => {},
          fetch,
          signOut: vi.fn<() => void>(),
          events: { subscribe: () => () => {} },
        }}
      >
        <QueryClientProvider client={queryClient}>
          <PlatformClientProvider
            client={client}
            tenantId="01900000-0001-7310-8000-000000000000"
            principalId="01900000-0000-7616-8461-000000000000"
          >
            <RouterProvider router={router} />
          </PlatformClientProvider>
        </QueryClientProvider>
      </HostProvider>,
    );
  });
  return { platform, history };
}

/** The open dialog. */
async function dialog() {
  return within(await screen.findByRole("dialog"));
}

describe("navigation", () => {
  it("shows the organisation screens to those who may read them, inside the organisation", async () => {
    await renderConsole({ path: "/organization/teams", permissions: ADMIN });
    const navigation = within(screen.getByRole("navigation", { name: "Main" }));
    expect(navigation.getByRole("link", { name: "Teams" }).getAttribute("href")).toBe("/organization/teams");
    expect(navigation.getByRole("link", { name: "Roles" }).getAttribute("href")).toBe("/organization/roles");
    expect(navigation.getByRole("link", { name: "Permissions" }).getAttribute("href")).toBe(
      "/organization/permissions",
    );
  });

  it("hides them from members without the permissions", async () => {
    await renderConsole({ path: "/", permissions: [] });
    expect(screen.queryByRole("link", { name: "Teams" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Roles" })).toBeNull();
  });
});

describe("teams", () => {
  it("shows the teams as a tree with subteams on demand", async () => {
    await renderConsole({ path: "/organization/teams", permissions: ADMIN });
    const list = await screen.findByRole("list", { name: "Teams" });
    expect(within(list).getByRole("link", { name: "Engineering" }).getAttribute("href")).toBe(
      "/organization/teams/01900000-0003-7656-8e67-000000000000",
    );
    expect(within(list).queryByRole("link", { name: "Web" })).toBeNull();
    fireEvent.click(within(list).getByRole("button", { name: "Show subteams of Engineering" }));
    const subteams = await screen.findByRole("list", { name: "Subteams of Engineering" });
    expect(within(subteams).getByRole("link", { name: "Web" })).toBeTruthy();
  });

  it("creates a team with an idempotency key and opens it", async () => {
    const { platform, history } = await renderConsole({ path: "/organization/teams", permissions: ADMIN });
    fireEvent.click(await screen.findByRole("button", { name: "Create team" }));
    const form = await dialog();
    fireEvent.change(form.getByLabelText(/Name/), { target: { value: "Platform" } });
    fireEvent.click(form.getByRole("button", { name: "Create team" }));
    await waitFor(() =>
      expect(history.location.pathname).toBe("/organization/teams/01900000-0003-7330-8000-000000000000"),
    );
    const created = platform.received.find(
      (request) => request.method === "POST" && request.path === "/teams",
    );
    expect(created?.body).toEqual({
      data: { type: "teams", attributes: { name: "Platform", description: "" } },
    });
    expect(created?.headers.get("idempotency-key")).toBeTruthy();
    expect(await screen.findByRole("heading", { level: 1, name: "Platform" })).toBeTruthy();
  });

  it("renames a team with the version it read", async () => {
    const { platform } = await renderConsole({
      path: "/organization/teams/01900000-0003-7656-8e67-000000000000",
      permissions: ADMIN,
    });
    fireEvent.click(await screen.findByRole("button", { name: "Rename" }));
    const form = await dialog();
    fireEvent.change(form.getByLabelText(/Name/), { target: { value: "R&D" } });
    fireEvent.click(form.getByRole("button", { name: "Save" }));
    expect(await screen.findByRole("heading", { level: 1, name: "R&D" })).toBeTruthy();
    const patch = platform.received.find((request) => request.method === "PATCH");
    expect(patch?.headers.get("if-match")).toBe('"01900000-0003-7656-8e67-000000000000-1"');
  });

  it("adds members and gives the team a permission with its subteams", async () => {
    const held = [...ADMIN, "mcp-gateway.use"];
    const { platform } = await renderConsole({
      path: "/organization/teams/01900000-0003-7656-8e67-000000000000",
      permissions: held,
    });
    fireEvent.click(await screen.findByRole("button", { name: "Add members" }));
    let form = await dialog();
    fireEvent.click(await form.findByRole("checkbox", { name: "Bob" }));
    fireEvent.click(form.getByRole("button", { name: "Add" }));
    const members = await screen.findByRole("table", { name: "Members" });
    expect(await within(members).findByText("Bob")).toBeTruthy();
    expect(platform.members.get("01900000-0003-7656-8e67-000000000000")).toEqual([
      { type: "users", id: "01900000-0000-7626-8f62-000000000000" },
    ]);

    fireEvent.click(await screen.findByRole("button", { name: "Assign permissions" }));
    form = await dialog();
    fireEvent.click(form.getByRole("checkbox", { name: /Use MCP Gateway/ }));
    fireEvent.click(form.getByRole("switch", { name: /Include subteams/ }));
    fireEvent.click(form.getByRole("button", { name: "Assign" }));
    const permissions = await screen.findByRole("table", { name: "Permissions" });
    expect(await within(permissions).findByText("Use MCP Gateway")).toBeTruthy();
    expect(within(permissions).getByText("Members and subteams")).toBeTruthy();
    expect(platform.access.get("01900000-0003-7656-8e67-000000000000:permissions")).toEqual([
      { type: "permissions", id: "mcp-gateway.use", meta: { includeSubteams: true } },
    ]);
  });

  it("shows the refusal of a permission the user does not hold", async () => {
    await renderConsole({
      path: "/organization/teams/01900000-0003-7656-8e67-000000000000",
      permissions: ADMIN,
    });
    fireEvent.click(await screen.findByRole("button", { name: "Assign permissions" }));
    const form = await dialog();
    fireEvent.click(await form.findByRole("checkbox", { name: /Use MCP Gateway/ }));
    fireEvent.click(form.getByRole("button", { name: "Assign" }));
    expect((await form.findByRole("alert")).textContent).toContain(
      "You can only give access that you hold yourself.",
    );
    expect(screen.getByRole("dialog")).toBeTruthy();
  });

  it("offers no changes to members without the permissions", async () => {
    await renderConsole({
      path: "/organization/teams/01900000-0003-7656-8e67-000000000000",
      permissions: ["platform.view_directory", "platform.view_access"],
    });
    expect(await screen.findByRole("heading", { level: 1, name: "Engineering" })).toBeTruthy();
    await screen.findByRole("table", { name: "Permissions" });
    expect(screen.queryByRole("button", { name: "Assign permissions" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Add members" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Rename" })).toBeNull();
  });

  it("says when a team does not exist", async () => {
    await renderConsole({
      path: "/organization/teams/01900000-0003-7676-8f6e-650000000000",
      permissions: ADMIN,
    });
    expect(await screen.findByRole("heading", { level: 1, name: "Page not found" })).toBeTruthy();
  });

  it("speaks German", async () => {
    await renderConsole({
      path: "/organization/teams/01900000-0003-7656-8e67-000000000000",
      permissions: ADMIN,
      language: "de",
    });
    expect(await screen.findByRole("button", { name: "Mitglieder hinzufügen" })).toBeTruthy();
    expect(await screen.findByRole("button", { name: "Berechtigungen vergeben" })).toBeTruthy();
  });

  it("has no accessibility violations", async () => {
    await renderConsole({
      path: "/organization/teams/01900000-0003-7656-8e67-000000000000",
      permissions: ADMIN,
    });
    await screen.findByRole("table", { name: "Permissions" });
    fireEvent.click(await screen.findByRole("button", { name: "Assign permissions" }));
    await (await dialog()).findByRole("checkbox", { name: /Use MCP Gateway/ });
    const { violations } = await axe.run(document.body, { rules: { "color-contrast": { enabled: false } } });
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(", ")}`)).toEqual([]);
  });
});

describe("roles and permissions", () => {
  it("lists the built-in roles, owner first", async () => {
    await renderConsole({ path: "/organization/roles", permissions: ADMIN });
    const table = await screen.findByRole("table", { name: "Roles" });
    await within(table).findByText("Owner");
    const names = within(table)
      .getAllByRole("link")
      .map((link) => link.textContent);
    expect(names).toEqual(["Owner", "Admin", "Member"]);
  });

  it("groups the permissions by platform and product", async () => {
    await renderConsole({ path: "/organization/permissions", permissions: ADMIN });
    expect(await screen.findByRole("table", { name: "Platform" })).toBeTruthy();
    const gateway = screen.getByRole("table", { name: "mcp-gateway" });
    expect(within(gateway).getByRole("link", { name: "Use MCP Gateway" }).getAttribute("href")).toBe(
      "/organization/permissions/mcp-gateway.use",
    );
  });

  it("saves a role's permissions as a whole set with the version it read", async () => {
    const { platform } = await renderConsole({
      path: "/organization/roles/01900000-0002-7616-846d-696e00000000",
      permissions: ADMIN,
    });
    const permissions = await screen.findByRole("checkbox", { name: /Manage teams/ });
    fireEvent.click(permissions);
    fireEvent.click(screen.getByRole("button", { name: "Save permissions" }));
    await waitFor(() =>
      expect(
        platform.roles.find((role) => role.id === "01900000-0002-7616-846d-696e00000000")?.permissionIds,
      ).toEqual(["platform.view_directory", "platform.manage_teams"]),
    );
    const patch = platform.received.find((request) => request.method === "PATCH");
    expect(patch?.headers.get("if-match")).toBe('"01900000-0002-7616-846d-696e00000000-1"');
  });

  it("gives a permission to a team from its page and leaves a team that holds it as it is", async () => {
    const held = [...ADMIN, "mcp-gateway.use"];
    const { platform } = await renderConsole({
      path: "/organization/permissions/mcp-gateway.use",
      permissions: held,
    });
    // Web already holds it with its subteams, which must not be narrowed.
    platform.access.set("01900000-0003-7776-8562-000000000000:permissions", [
      { type: "permissions", id: "mcp-gateway.use", meta: { includeSubteams: true } },
    ]);
    fireEvent.click(await screen.findByRole("button", { name: "Assign" }));
    const form = await dialog();
    fireEvent.click(await form.findByRole("radio", { name: "Teams" }));
    fireEvent.click(await form.findByRole("checkbox", { name: "Engineering" }));
    fireEvent.click(await form.findByRole("checkbox", { name: "Web" }));
    fireEvent.click(form.getByRole("button", { name: "Assign" }));
    // The batch is done when the dialog closes.
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() =>
      expect(platform.access.get("01900000-0003-7656-8e67-000000000000:permissions")).toEqual([
        { type: "permissions", id: "mcp-gateway.use", meta: { includeSubteams: false } },
      ]),
    );
    expect(
      platform.received.some(
        (request) =>
          request.method === "POST" && request.path.includes("01900000-0003-7776-8562-000000000000"),
      ),
    ).toBe(false);
    expect(platform.access.get("01900000-0003-7776-8562-000000000000:permissions")).toEqual([
      { type: "permissions", id: "mcp-gateway.use", meta: { includeSubteams: true } },
    ]);
  });
});
