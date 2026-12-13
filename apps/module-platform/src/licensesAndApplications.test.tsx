import { createPlatformFetch } from "@funduslabs/module-sdk/host";
import { createPlatformClient, moduleFetch } from "@funduslabs/platform-sdk";
import { PlatformClientProvider } from "@funduslabs/platform-sdk/react";
import { Toaster } from "@funduslabs/ui";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { HostSession } from "./bootstrap/interfaces.ts";
import { HostProvider } from "./host/HostContext.tsx";
import { createHostI18n } from "./i18n/createHostI18n.ts";
import { createHostRouter } from "./router/createHostRouter.tsx";

afterEach(cleanup);

const API = "/api/platform/v1/organization";
const JSON_API = "application/vnd.api+json";

interface StoredLicense {
  id: string;
  product: string;
  attributes: Record<string, unknown>;
  version: number;
}

interface StoredApplication {
  id: string;
  attributes: Record<string, unknown>;
  version: number;
}

interface FakePlatformInput {
  licenses?: StoredLicense[];
  /** `meta.salesEmail` of the products. */
  salesEmail?: string;
  applications?: StoredApplication[];
  /** Applications per page, with `links.next`; all in one page by default. */
  applicationPageSize?: number;
  /** The first request of a further page of applications fails (503). */
  failFurtherPageOnce?: boolean;
  /** Holds the answer to a request until the returned promise resolves. */
  hold?: (request: Request) => Promise<void> | undefined;
}

/**
 * The organisation API of the platform in memory: products with their
 * licenses (`include=license`), read-only, and the applications, page by
 * page, changed with `ETag` and `If-Match`.
 * Records every change it was sent.
 */
function fakePlatform(input: FakePlatformInput = {}) {
  const licenses = input.licenses ?? [];
  const applications = input.applications ?? [];
  const pageRequests: string[] = [];
  let failFurtherPage = input.failFurtherPageOnce === true;
  const changes: { method: string; path: string; body: unknown; headers: Record<string, string> }[] = [];
  const products = [
    {
      id: "mcp-gateway",
      attributes: {
        name: "MCP Gateway",
        description: "Governs the MCP tools of agents.",
        localizedName: { en: "MCP Gateway", de: "MCP-Gateway" },
        plans: [
          { id: "team", name: "Team", trialDays: 14, limits: { seats: 5 } },
          { id: "enterprise", name: "Enterprise", limits: { seats: null, servers: 100 } },
        ],
        defaultPlan: "team",
      },
    },
    {
      id: "notes",
      attributes: {
        name: "Notes",
        description: "",
        status: "incompatible",
        plans: [{ id: "basic", name: "Basic" }],
        defaultPlan: "basic",
      },
    },
  ];
  const document = (data: unknown, status = 200, etag?: string) =>
    new Response(JSON.stringify(data), {
      status,
      headers: { "content-type": JSON_API, ...(etag === undefined ? {} : { etag }) },
    });
  const error = (status: number, code: string) =>
    new Response(JSON.stringify({ errors: [{ status: String(status), code, detail: code }] }), {
      status,
      headers: { "content-type": JSON_API },
    });
  const licenseResource = (license: StoredLicense) => ({
    type: "licenses",
    id: license.id,
    attributes: license.attributes,
    relationships: { product: { data: { type: "products", id: license.product } } },
  });
  const applicationResource = (application: StoredApplication) => ({
    type: "applications",
    id: application.id,
    attributes: application.attributes,
  });
  const send = async (request: Request): Promise<Response> => {
    await input.hold?.(request);
    const url = new URL(request.url);
    const path = url.pathname;
    const body = request.method === "GET" ? undefined : await request.json();
    if (request.method !== "GET") {
      changes.push({ method: request.method, path, body, headers: Object.fromEntries(request.headers) });
    }
    if (request.method === "GET" && path === `${API}/products`) {
      // The screen reads the licenses with the products.
      if (url.searchParams.get("include") !== "license") return error(400, "bad_request");
      return document({
        data: products.map((product) => {
          const license = licenses.find((candidate) => candidate.product === product.id);
          return {
            type: "products",
            ...product,
            relationships: {
              license: { data: license === undefined ? null : { type: "licenses", id: license.id } },
            },
          };
        }),
        included: licenses.map(licenseResource),
        links: { next: null },
        ...(input.salesEmail === undefined ? {} : { meta: { salesEmail: input.salesEmail } }),
      });
    }
    const item = (records: (StoredLicense | StoredApplication)[], prefix: string) =>
      path.startsWith(prefix) ? records.find((record) => `${prefix}${record.id}` === path) : undefined;
    const license = item(licenses, `${API}/licenses/`) as StoredLicense | undefined;
    const application = item(applications, `${API}/applications/`) as StoredApplication | undefined;
    const record = license ?? application;
    if (record !== undefined) {
      const resource = () => (license === undefined ? applicationResource(record) : licenseResource(license));
      if (request.method === "GET") return document({ data: resource() }, 200, `"${record.version}"`);
      if (license !== undefined) return error(405, "method_not_allowed");
      if (request.headers.get("if-match") !== `"${record.version}"`) return error(412, "precondition_failed");
      const { attributes } = (body as { data: { attributes: Record<string, unknown> } }).data;
      record.attributes = { ...record.attributes, ...attributes };
      record.version += 1;
      return document({ data: resource() }, 200, `"${record.version}"`);
    }
    if (request.method === "GET" && path === `${API}/applications`) {
      const status = url.searchParams.get("filter[status]");
      const after = url.searchParams.get("page[after]");
      pageRequests.push(url.search);
      if (after !== null && failFurtherPage) {
        failFurtherPage = false;
        return error(503, "unavailable");
      }
      const matching = applications.filter(
        (candidate) => status === null || candidate.attributes["status"] === status,
      );
      const start = after === null ? 0 : Number(after);
      const size = input.applicationPageSize ?? matching.length;
      const end = start + size;
      return document({
        data: matching.slice(start, end).map(applicationResource),
        links: { next: end < matching.length ? `${API}/applications?page[after]=${end}` : null },
      });
    }
    return error(404, "not_found");
  };
  return { send, changes, licenses, applications, pageRequests };
}

const owner: HostSession = {
  principal: { id: "usr_1", type: "user", displayName: "Ada" },
  tenant: { id: "ten_1", name: "Kestrel Logistics" },
  permissions: ["platform.manage_organization", "platform.manage_applications"],
  language: "en",
};

async function renderPage(
  path: string,
  platform: ReturnType<typeof fakePlatform>,
  session: HostSession = owner,
) {
  const fetch = createPlatformFetch({ send: platform.send, language: session.language });
  const client = createPlatformClient({ platformUrl: location.origin, transport: moduleFetch(fetch) });
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const { router, loaded, unavailable } = createHostRouter({
    loaded: [],
    unavailable: [],
    queryClient,
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  await act(async () => {
    render(
      <HostProvider
        value={{
          session,
          loaded,
          unavailable,
          i18n: createHostI18n(session.language),
          fetch,
          signOut: vi.fn<() => void>(),
        }}
      >
        <QueryClientProvider client={queryClient}>
          <PlatformClientProvider
            client={client}
            tenantId={session.tenant.id}
            principalId={session.principal.id}
          >
            <RouterProvider router={router} />
            <Toaster />
          </PlatformClientProvider>
        </QueryClientProvider>
      </HostProvider>,
    );
  });
}

const gatewayCard = () =>
  screen.getByText("MCP Gateway", { selector: "h2" }).closest("[data-product]") as HTMLElement;

/** Opens the table's filter menu and checks the option `name`. */
async function pickFilter(name: string) {
  fireEvent.keyDown(screen.getByRole("button", { name: "Filter" }), { key: "Enter" });
  fireEvent.click(await screen.findByRole("menuitemcheckbox", { name }));
  fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
}

describe("products and licenses", () => {
  it("lists the products with their licenses, seats and limits", async () => {
    await renderPage(
      "/organization/products",
      fakePlatform({
        licenses: [
          {
            id: "lic_1",
            product: "mcp-gateway",
            attributes: {
              plan: "enterprise",
              status: "active",
              endsAt: null,
              limits: { seats: 10, servers: 100 },
              usage: { seats: 4 },
            },
            version: 1,
          },
        ],
      }),
    );
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Products and licenses");
    await screen.findByText("MCP Gateway", { selector: "h2" });
    const gateway = within(gatewayCard());
    expect(gateway.getByText("Active")).toBeTruthy();
    expect(gateway.getByText("Enterprise")).toBeTruthy();
    expect(gateway.getByRole("progressbar", { name: "4 of 10 used" })).toBeTruthy();
    expect(gateway.getByText("servers")).toBeTruthy();
    const notes = within(
      screen.getByText("Notes", { selector: "h2" }).closest("[data-product]") as HTMLElement,
    );
    expect(notes.getByText("No license")).toBeTruthy();
  });

  it("never offers to acquire, change or cancel a license", async () => {
    const platform = fakePlatform({
      licenses: [
        {
          id: "lic_1",
          product: "mcp-gateway",
          attributes: { plan: "team", status: "trial", limits: { seats: 5 }, usage: { seats: 2 } },
          version: 1,
        },
      ],
    });
    await renderPage("/organization/products", platform);
    await screen.findByText("MCP Gateway", { selector: "h2" });
    expect(
      screen.getByText(/Only the operator of this installation can grant or change a license/u),
    ).toBeTruthy();
    expect(within(screen.getByRole("list", { name: "Products" })).queryAllByRole("button")).toEqual([]);
    expect(platform.changes).toEqual([]);
  });

  it("warns about products the console cannot load", async () => {
    await renderPage("/organization/products", fakePlatform());
    const notes = within(
      (await screen.findByText("Notes", { selector: "h2" })).closest("[data-product]") as HTMLElement,
    );
    expect(notes.getByText("This product cannot be loaded")).toBeTruthy();
    expect(notes.getByText(/does not support the installed version/u)).toBeTruthy();
    expect(within(gatewayCard()).queryByText("This product cannot be loaded")).toBeNull();
  });

  it("offers to write to sales only when the installation names an address", async () => {
    await renderPage("/organization/products", fakePlatform({ salesEmail: "sales@example.com" }));
    await screen.findByText("MCP Gateway", { selector: "h2" });
    expect(screen.getByRole("link", { name: "Contact sales" }).getAttribute("href")).toBe(
      "mailto:sales@example.com",
    );
    cleanup();
    await renderPage("/organization/products", fakePlatform());
    await screen.findByText("MCP Gateway", { selector: "h2" });
    expect(screen.queryByRole("link", { name: "Contact sales" })).toBeNull();
  });

  it("is only in the navigation of those who manage the organization", async () => {
    await renderPage("/organization/products", fakePlatform());
    expect(await screen.findByRole("link", { name: "Products and licenses" })).toBeTruthy();
    cleanup();
    await renderPage("/organization/products", fakePlatform(), { ...owner, permissions: [] });
    expect(screen.queryByRole("link", { name: "Products and licenses" })).toBeNull();
  });

  it("speaks German", async () => {
    await renderPage("/organization/products", fakePlatform(), { ...owner, language: "de" });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Produkte und Lizenzen");
    expect(await screen.findByText("MCP-Gateway", { selector: "h2" })).toBeTruthy();
    expect(screen.getByText(/Nur der Betreiber dieser Installation kann Lizenzen vergeben/u)).toBeTruthy();
  });

  it("has no accessibility violations", async () => {
    await renderPage(
      "/organization/products",
      fakePlatform({
        licenses: [
          {
            id: "lic_1",
            product: "mcp-gateway",
            attributes: { plan: "team", status: "trial", limits: { seats: 5 }, usage: { seats: 2 } },
            version: 1,
          },
        ],
      }),
    );
    await screen.findByText("MCP Gateway", { selector: "h2" });
    const { violations } = await axe.run(document.body, { rules: { "color-contrast": { enabled: false } } });
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(", ")}`)).toEqual([]);
  });
});

describe("applications", () => {
  const mcpClient: StoredApplication = {
    id: "app_1",
    attributes: {
      clientName: "Claude Desktop",
      status: "active",
      registeredAt: "2026-11-01T09:00:00Z",
      lastUsedAt: "2026-12-01T10:30:00Z",
      redirectUris: ["http://127.0.0.1:33418/callback", "https://claude.example.com/oauth/callback"],
    },
    version: 1,
  };

  it("lists the applications and blocks one after saying what it revokes", async () => {
    const platform = fakePlatform({ applications: [structuredClone(mcpClient)] });
    await renderPage("/organization/applications", platform);
    const navigation = screen.getByRole("navigation", { name: "Main" });
    expect(within(navigation).getByRole("link", { name: "Applications" }).getAttribute("aria-current")).toBe(
      "page",
    );
    const row = (await screen.findByText("Claude Desktop")).closest("tr") as HTMLElement;
    expect(within(row).getByText("app_1")).toBeTruthy();
    expect(within(row).getByText("Active")).toBeTruthy();
    fireEvent.click(within(row).getByRole("button", { name: "Block Claude Desktop" }));
    const dialog = within(await screen.findByRole("alertdialog"));
    expect(dialog.getByText(/all its tokens are revoked at once/u)).toBeTruthy();
    // Registration is open: the client id and redirect hosts tell look-alikes apart.
    expect(dialog.getByText("Client ID: app_1")).toBeTruthy();
    expect(dialog.getByText("Redirects to 127.0.0.1:33418, claude.example.com")).toBeTruthy();
    fireEvent.click(dialog.getByRole("button", { name: "Block" }));
    await waitFor(() =>
      expect(
        within(screen.getByText("Claude Desktop").closest("tr") as HTMLElement).getByText("Blocked"),
      ).toBeTruthy(),
    );
    expect(platform.changes).toEqual([
      expect.objectContaining({
        method: "PATCH",
        path: `${API}/applications/app_1`,
        body: { data: { type: "applications", id: "app_1", attributes: { status: "blocked" } } },
        headers: expect.objectContaining({ "if-match": '"1"' }),
      }),
    ]);
    expect(screen.getByRole("button", { name: "Unblock Claude Desktop" })).toBeTruthy();
  });

  it("keeps the rows it has when a further page fails, and reads that page again", async () => {
    const second = { ...structuredClone(mcpClient), id: "app_2" };
    second.attributes = { ...second.attributes, clientName: "Second client" };
    const platform = fakePlatform({
      applications: [structuredClone(mcpClient), second],
      applicationPageSize: 1,
      failFurtherPageOnce: true,
    });
    await renderPage("/organization/applications", platform);
    await screen.findByText("Claude Desktop");
    fireEvent.click(screen.getByRole("button", { name: "Show more" }));
    expect(await screen.findByText("More applications could not be read.")).toBeTruthy();
    expect(screen.getByText("Claude Desktop")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Second client")).toBeTruthy();
    const further = platform.pageRequests.filter((search) => search.includes("page[after]=1"));
    expect(further).toHaveLength(2);
    expect(further.every((search) => search.includes("sort=-lastUsedAt"))).toBe(true);
  });

  it("asks only about the application clicked last when reads answer out of order", async () => {
    const second = { ...structuredClone(mcpClient), id: "app_2" };
    second.attributes = { ...second.attributes, clientName: "Second client" };
    let release = () => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    const platform = fakePlatform({
      applications: [structuredClone(mcpClient), second],
      hold: (request) =>
        request.method === "GET" && new URL(request.url).pathname === `${API}/applications/app_1`
          ? held
          : undefined,
    });
    await renderPage("/organization/applications", platform);
    fireEvent.click(await screen.findByRole("button", { name: "Block Claude Desktop" }));
    fireEvent.click(screen.getByRole("button", { name: "Block Second client" }));
    const dialog = within(await screen.findByRole("alertdialog"));
    expect(dialog.getByText("Client ID: app_2")).toBeTruthy();
    await act(async () => release());
    expect(dialog.getByText("Client ID: app_2")).toBeTruthy();
    fireEvent.click(dialog.getByRole("button", { name: "Block" }));
    await waitFor(() => expect(platform.changes).toHaveLength(1));
    expect(platform.changes[0]?.path).toBe(`${API}/applications/app_2`);
  });

  it("blocks an application in use whose last use changed while asking, but not a changed one", async () => {
    const platform = fakePlatform({ applications: [structuredClone(mcpClient)] });
    await renderPage("/organization/applications", platform);
    fireEvent.click(await screen.findByRole("button", { name: "Block Claude Desktop" }));
    let dialog = within(await screen.findByRole("alertdialog"));
    const stored = platform.applications[0] as StoredApplication;
    stored.attributes = { ...stored.attributes, lastUsedAt: "2026-12-02T08:00:00Z" };
    stored.version = 2;
    fireEvent.click(dialog.getByRole("button", { name: "Block" }));
    expect(await screen.findByText("Claude Desktop is blocked.")).toBeTruthy();
    expect(stored.attributes["status"]).toBe("blocked");

    fireEvent.click(await screen.findByRole("button", { name: "Unblock Claude Desktop" }));
    dialog = within(await screen.findByRole("alertdialog"));
    stored.attributes = { ...stored.attributes, redirectUris: ["https://elsewhere.example.net/callback"] };
    stored.version += 1;
    fireEvent.click(dialog.getByRole("button", { name: "Unblock" }));
    expect((await screen.findAllByText(/Someone changed this in the meantime/u)).length).toBeGreaterThan(0);
    expect(stored.attributes["status"]).toBe("blocked");
  });

  it("names native-app redirects by scheme and gives focus to the search when the row is gone", async () => {
    const native = structuredClone(mcpClient);
    native.attributes = { ...native.attributes, redirectUris: ["com.example.app:/oauth/callback"] };
    await renderPage("/organization/applications", fakePlatform({ applications: [native] }));
    await screen.findByRole("button", { name: "Filter" });
    await pickFilter("Active");
    const button = await screen.findByRole("button", { name: "Block Claude Desktop" });
    expect(screen.getByText("Redirects to com.example.app:")).toBeTruthy();
    button.focus();
    fireEvent.click(button);
    const dialog = within(await screen.findByRole("alertdialog"));
    fireEvent.click(dialog.getByRole("button", { name: "Block" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("searchbox", { name: "Search by name" })),
    );
  });

  it("filters by status", async () => {
    const blocked = { ...structuredClone(mcpClient), id: "app_2" };
    blocked.attributes = {
      ...blocked.attributes,
      clientName: "Old client",
      status: "blocked",
      lastUsedAt: null,
    };
    await renderPage(
      "/organization/applications",
      fakePlatform({ applications: [structuredClone(mcpClient), blocked] }),
    );
    await screen.findByText("Old client");
    expect(screen.getByText("Never")).toBeTruthy();
    await pickFilter("Blocked");
    expect(await screen.findByText("Old client")).toBeTruthy();
    expect(screen.queryByText("Claude Desktop")).toBeNull();
  });

  it("reads nothing without platform.manage_applications", async () => {
    const platform = fakePlatform({ applications: [structuredClone(mcpClient)] });
    const send = vi.fn<(request: Request) => Promise<Response>>(platform.send);
    await renderPage("/organization/applications", { ...platform, send }, { ...owner, permissions: [] });
    expect(screen.getByText("You may not manage applications")).toBeTruthy();
    expect(send).not.toHaveBeenCalled();
    expect(screen.queryByRole("link", { name: "Applications" })).toBeNull();
  });

  it("has no accessibility violations", async () => {
    await renderPage(
      "/organization/applications",
      fakePlatform({ applications: [structuredClone(mcpClient)] }),
    );
    await screen.findByText("Claude Desktop");
    const { violations } = await axe.run(document.body, { rules: { "color-contrast": { enabled: false } } });
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(", ")}`)).toEqual([]);
  });
});
