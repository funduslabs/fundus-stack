import { createPlatformFetch } from "@fundusstack/module-sdk/host";
import { createPlatformClient, moduleFetch } from "@fundusstack/platform-sdk";
import { PlatformClientProvider } from "@fundusstack/platform-sdk/react";
import { Toaster } from "@fundusstack/ui";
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

const API = "/api/platform/v1/organization";
const JSON_API = "application/vnd.api+json";

interface StoredApplication {
  id: string;
  attributes: Record<string, unknown>;
  version: number;
}

interface FakePlatformInput {
  /** The slugs of the products that are enabled for the organisation. */
  enabled?: string[];
  applications?: StoredApplication[];
  /** Applications per page, with `links.next`; all in one page by default. */
  applicationPageSize?: number;
  /** The first request of a further page of applications fails (503). */
  failFurtherPageOnce?: boolean;
  /** Holds the answer to a request until the returned promise resolves. */
  hold?: (request: Request) => Promise<void> | undefined;
}

/**
 * The organisation API of the platform in memory: products and whether
 * each is enabled, read-only, and the applications, page by
 * page, changed with `ETag` and `If-Match`.
 * Records every change it was sent.
 */
function fakePlatform(input: FakePlatformInput = {}) {
  const enabled = input.enabled ?? [];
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
      },
    },
    {
      id: "notes",
      attributes: {
        name: "Notes",
        description: "",
        status: "incompatible",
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
      return document({
        data: products.map((product) => ({
          type: "products",
          id: product.id,
          attributes: { ...product.attributes, enabled: enabled.includes(product.id) },
        })),
        links: { next: null },
      });
    }
    const application = applications.find((candidate) => `${API}/applications/${candidate.id}` === path);
    if (application !== undefined) {
      if (request.method === "GET") {
        return document({ data: applicationResource(application) }, 200, `"${application.version}"`);
      }
      if (request.headers.get("if-match") !== `"${application.version}"`)
        return error(412, "precondition_failed");
      const { attributes } = (body as { data: { attributes: Record<string, unknown> } }).data;
      application.attributes = { ...application.attributes, ...attributes };
      application.version += 1;
      return document({ data: applicationResource(application) }, 200, `"${application.version}"`);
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
  return { send, changes, applications, pageRequests };
}

const owner: IHostSession = {
  principal: { id: "01900000-0000-7310-8000-000000000000", type: "user", displayName: "Ada" },
  tenant: { id: "01900000-0001-7310-8000-000000000000", name: "Kestrel Logistics" },
  permissions: ["platform.manage_organization", "platform.manage_applications"],
  language: "en",
};

async function renderPage(
  path: string,
  platform: ReturnType<typeof fakePlatform>,
  session: IHostSession = owner,
) {
  const fetch = createPlatformFetch({ send: platform.send, language: session.language });
  const client = createPlatformClient({ platformUrl: location.origin, transport: moduleFetch(fetch) });
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const { router } = createHostRouter({
    queryClient,
    history: createMemoryHistory({ initialEntries: [path] }),
  });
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

describe("products", () => {
  it("marks every product as enabled or not enabled", async () => {
    await renderPage("/organization/products", fakePlatform({ enabled: ["mcp-gateway"] }));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Products");
    await screen.findByText("MCP Gateway", { selector: "h2" });
    const gateway = within(gatewayCard());
    expect(gateway.getByText("Enabled")).toBeTruthy();
    expect(gateway.queryByText(/Contact us/u)).toBeNull();
    const notes = within(
      screen.getByText("Notes", { selector: "h2" }).closest("[data-product]") as HTMLElement,
    );
    expect(notes.getByText("Not enabled")).toBeTruthy();
    expect(notes.getByText(/Contact us to enable it/u)).toBeTruthy();
  });

  it("shows no plan, seat, limit or date, and never offers to change anything", async () => {
    const platform = fakePlatform({ enabled: ["mcp-gateway"] });
    await renderPage("/organization/products", platform);
    await screen.findByText("MCP Gateway", { selector: "h2" });
    const list = within(screen.getByRole("list", { name: "Products" }));
    expect(list.queryAllByRole("button")).toEqual([]);
    expect(list.queryByText(/plan|seat|limit|trial|license/iu)).toBeNull();
    expect(platform.changes).toEqual([]);
  });

  it("warns about enabled products the console cannot load", async () => {
    await renderPage("/organization/products", fakePlatform({ enabled: ["mcp-gateway", "notes"] }));
    const notes = within(
      (await screen.findByText("Notes", { selector: "h2" })).closest("[data-product]") as HTMLElement,
    );
    expect(notes.getByText("This product cannot be loaded")).toBeTruthy();
    expect(notes.getByText(/does not support the installed version/u)).toBeTruthy();
    expect(within(gatewayCard()).queryByText("This product cannot be loaded")).toBeNull();
  });

  it("does not warn about a product that is not enabled", async () => {
    await renderPage("/organization/products", fakePlatform());
    const notes = within(
      (await screen.findByText("Notes", { selector: "h2" })).closest("[data-product]") as HTMLElement,
    );
    expect(notes.queryByText("This product cannot be loaded")).toBeNull();
  });

  it("is only in the navigation of those who manage the organization", async () => {
    await renderPage("/organization/products", fakePlatform());
    expect(await screen.findByRole("link", { name: "Products" })).toBeTruthy();
    cleanup();
    await renderPage("/organization/products", fakePlatform(), { ...owner, permissions: [] });
    expect(screen.queryByRole("link", { name: "Products" })).toBeNull();
  });

  it("speaks German", async () => {
    await renderPage("/organization/products", fakePlatform({ enabled: ["mcp-gateway"] }), {
      ...owner,
      language: "de",
    });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Produkte");
    expect(await screen.findByText("MCP-Gateway", { selector: "h2" })).toBeTruthy();
    expect(screen.getByText("Aktiviert")).toBeTruthy();
    expect(screen.getByText("Nicht aktiviert")).toBeTruthy();
  });

  it("has no accessibility violations", async () => {
    await renderPage("/organization/products", fakePlatform({ enabled: ["mcp-gateway"] }));
    await screen.findByText("MCP Gateway", { selector: "h2" });
    const { violations } = await axe.run(document.body, { rules: { "color-contrast": { enabled: false } } });
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(", ")}`)).toEqual([]);
  });
});

describe("applications", () => {
  const mcpClient: StoredApplication = {
    id: "01900000-0011-7310-8000-000000000000",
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
    expect(within(row).getByText("01900000-0011-7310-8000-000000000000")).toBeTruthy();
    expect(within(row).getByText("Active")).toBeTruthy();
    fireEvent.click(within(row).getByRole("button", { name: "Block Claude Desktop" }));
    const dialog = within(await screen.findByRole("alertdialog"));
    expect(dialog.getByText(/all its tokens are revoked at once/u)).toBeTruthy();
    // Registration is open: the client id and redirect hosts tell look-alikes apart.
    expect(dialog.getByText("Client ID: 01900000-0011-7310-8000-000000000000")).toBeTruthy();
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
        path: `${API}/applications/01900000-0011-7310-8000-000000000000`,
        body: {
          data: {
            type: "applications",
            id: "01900000-0011-7310-8000-000000000000",
            attributes: { status: "blocked" },
          },
        },
        headers: expect.objectContaining({ "if-match": '"1"' }),
      }),
    ]);
    expect(screen.getByRole("button", { name: "Unblock Claude Desktop" })).toBeTruthy();
  });

  it("keeps the rows it has when a further page fails, and reads that page again", async () => {
    const second = { ...structuredClone(mcpClient), id: "01900000-0011-7320-8000-000000000000" };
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
    const second = { ...structuredClone(mcpClient), id: "01900000-0011-7320-8000-000000000000" };
    second.attributes = { ...second.attributes, clientName: "Second client" };
    let release = () => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    const platform = fakePlatform({
      applications: [structuredClone(mcpClient), second],
      hold: (request) =>
        request.method === "GET" &&
        new URL(request.url).pathname === `${API}/applications/01900000-0011-7310-8000-000000000000`
          ? held
          : undefined,
    });
    await renderPage("/organization/applications", platform);
    fireEvent.click(await screen.findByRole("button", { name: "Block Claude Desktop" }));
    fireEvent.click(screen.getByRole("button", { name: "Block Second client" }));
    const dialog = within(await screen.findByRole("alertdialog"));
    expect(dialog.getByText("Client ID: 01900000-0011-7320-8000-000000000000")).toBeTruthy();
    await act(async () => release());
    expect(dialog.getByText("Client ID: 01900000-0011-7320-8000-000000000000")).toBeTruthy();
    fireEvent.click(dialog.getByRole("button", { name: "Block" }));
    await waitFor(() => expect(platform.changes).toHaveLength(1));
    expect(platform.changes[0]?.path).toBe(`${API}/applications/01900000-0011-7320-8000-000000000000`);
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
    const blocked = { ...structuredClone(mcpClient), id: "01900000-0011-7320-8000-000000000000" };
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
    // The top bar reads the user's notifications; the page reads nothing.
    const paths = send.mock.calls.map(([request]) => new URL(request.url).pathname);
    expect(paths.filter((path) => !path.endsWith("/auth/notifications"))).toEqual([]);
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
