import { createPlatformFetch } from "@funduslabs/module-sdk";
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
  applications?: StoredApplication[];
  /** The next acquisition is stored, but its answer is lost (503). */
  loseAcquireAnswer?: boolean;
  /** Applications per page, with `links.next`; all in one page by default. */
  applicationPageSize?: number;
  /** The first request of a further page of applications fails (503). */
  failFurtherPageOnce?: boolean;
  /** Holds the answer to a request until the returned promise resolves. */
  hold?: (request: Request) => Promise<void> | undefined;
}

/**
 * The organisation API of the platform in memory: products with their
 * licenses (`include=license`), acquiring (replayed per idempotency key),
 * changes with `ETag` and `If-Match`, and the applications, page by page.
 * Records every change it was sent.
 */
function fakePlatform(input: FakePlatformInput = {}) {
  const licenses = input.licenses ?? [];
  const applications = input.applications ?? [];
  const acquisitions = new Map<string, StoredLicense>();
  const pageRequests: string[] = [];
  let loseAcquireAnswer = input.loseAcquireAnswer === true;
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
      });
    }
    if (request.method === "POST" && path === `${API}/licenses`) {
      const { data } = body as { data: { attributes: { plan: string }; relationships: any } };
      const product = data.relationships.product.data.id as string;
      const key = request.headers.get("idempotency-key") ?? "";
      const replayed = acquisitions.get(key);
      if (replayed !== undefined)
        return document({ data: licenseResource(replayed) }, 201, `"${replayed.version}"`);
      if (licenses.some((license) => license.product === product)) return error(409, "license_exists");
      const license: StoredLicense = {
        id: `lic_${licenses.length + 1}`,
        product,
        attributes: {
          plan: data.attributes.plan,
          status: data.attributes.plan === "team" ? "trial" : "active",
          trialEndsAt: data.attributes.plan === "team" ? "2027-01-15T00:00:00Z" : null,
          endsAt: null,
          limits: { seats: data.attributes.plan === "team" ? 5 : null },
          usage: { seats: 0 },
        },
        version: 1,
      };
      licenses.push(license);
      acquisitions.set(key, license);
      if (loseAcquireAnswer) {
        loseAcquireAnswer = false;
        return error(503, "unavailable");
      }
      return document({ data: licenseResource(license) }, 201, `"${license.version}"`);
    }
    const item = (records: (StoredLicense | StoredApplication)[], prefix: string) =>
      path.startsWith(prefix) ? records.find((record) => `${prefix}${record.id}` === path) : undefined;
    const license = item(licenses, `${API}/licenses/`) as StoredLicense | undefined;
    const application = item(applications, `${API}/applications/`) as StoredApplication | undefined;
    const record = license ?? application;
    if (record !== undefined) {
      const resource = () => (license === undefined ? applicationResource(record) : licenseResource(license));
      if (request.method === "GET") return document({ data: resource() }, 200, `"${record.version}"`);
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
  permissions: ["platform.manage_licenses", "platform.manage_applications"],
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
    expect(gateway.getByRole("button", { name: "Cancel the license of MCP Gateway" })).toBeTruthy();
    const notes = within(
      screen.getByText("Notes", { selector: "h2" }).closest("[data-product]") as HTMLElement,
    );
    expect(notes.getByText("No license")).toBeTruthy();
    expect(notes.getByRole("button", { name: "Acquire Notes" })).toBeTruthy();
  });

  it("acquires a product on the chosen plan with an idempotency key", async () => {
    const platform = fakePlatform();
    await renderPage("/organization/products", platform);
    fireEvent.click(await screen.findByRole("button", { name: "Acquire MCP Gateway" }));
    const dialog = within(await screen.findByRole("dialog"));
    expect(dialog.getByRole("radio", { name: "Team" }).getAttribute("aria-checked")).toBe("true");
    expect(dialog.getByText("14-day trial for a first acquisition · Up to 5 seats")).toBeTruthy();
    fireEvent.click(dialog.getByRole("radio", { name: "Enterprise" }));
    fireEvent.click(dialog.getByRole("button", { name: "Acquire" }));
    await waitFor(() => expect(within(gatewayCard()).getByText("Active")).toBeTruthy());
    expect(platform.changes).toHaveLength(1);
    expect(platform.changes[0]?.body).toEqual({
      data: {
        type: "licenses",
        attributes: { plan: "enterprise" },
        relationships: { product: { data: { type: "products", id: "mcp-gateway" } } },
      },
    });
    expect(platform.changes[0]?.headers["idempotency-key"]).toMatch(/^[0-9a-f-]{36}$/u);
    expect(await screen.findByText("MCP Gateway acquired.")).toBeTruthy();
  });

  it("cancels a trial at its end, after asking, with the ETag it read", async () => {
    const platform = fakePlatform({
      licenses: [
        {
          id: "lic_1",
          product: "mcp-gateway",
          attributes: {
            plan: "team",
            status: "trial",
            trialEndsAt: "2027-01-15T00:00:00Z",
            usage: { seats: 1 },
          },
          version: 3,
        },
      ],
    });
    await renderPage("/organization/products", platform);
    expect(await screen.findByRole("button", { name: "Activate the license of MCP Gateway" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Cancel the license of MCP Gateway" }));
    const dialog = within(await screen.findByRole("alertdialog"));
    expect(dialog.getByText(/Access ends on Jan 15, 2027/u)).toBeTruthy();
    fireEvent.click(dialog.getByRole("button", { name: "Cancel license" }));
    await waitFor(() => expect(within(gatewayCard()).getByText("Cancelled")).toBeTruthy());
    expect(platform.changes).toEqual([
      expect.objectContaining({
        method: "PATCH",
        path: `${API}/licenses/lic_1`,
        body: { data: { type: "licenses", id: "lic_1", attributes: { status: "cancelled" } } },
        headers: expect.objectContaining({ "if-match": '"3"' }),
      }),
    ]);
    expect(
      within(gatewayCard()).getByRole("button", { name: "Renew the license of MCP Gateway" }),
    ).toBeTruthy();
  });

  it("asks about the license as it is now, not as the page showed it", async () => {
    const platform = fakePlatform({
      licenses: [
        {
          id: "lic_1",
          product: "mcp-gateway",
          attributes: { plan: "team", status: "active", endsAt: "2027-03-01T00:00:00Z" },
          version: 1,
        },
      ],
    });
    await renderPage("/organization/products", platform);
    await screen.findByRole("button", { name: "Cancel the license of MCP Gateway" });
    // An operator makes the license open-ended after the page read it.
    const stored = platform.licenses[0] as StoredLicense;
    stored.attributes = { ...stored.attributes, endsAt: null };
    stored.version = 2;
    fireEvent.click(screen.getByRole("button", { name: "Cancel the license of MCP Gateway" }));
    const dialog = within(await screen.findByRole("alertdialog"));
    expect(dialog.getByText(/Access ends now/u)).toBeTruthy();
    fireEvent.click(dialog.getByRole("button", { name: "Cancel license" }));
    await waitFor(() => expect(platform.changes).toHaveLength(1));
    expect(platform.changes[0]?.headers["if-match"]).toBe('"2"');
  });

  it("does not ask when the status changed since the page read it", async () => {
    const platform = fakePlatform({
      licenses: [
        { id: "lic_1", product: "mcp-gateway", attributes: { plan: "team", status: "active" }, version: 1 },
      ],
    });
    await renderPage("/organization/products", platform);
    await screen.findByRole("button", { name: "Cancel the license of MCP Gateway" });
    const stored = platform.licenses[0] as StoredLicense;
    stored.attributes = { ...stored.attributes, status: "expired" };
    fireEvent.click(screen.getByRole("button", { name: "Cancel the license of MCP Gateway" }));
    expect(await screen.findByText(/Someone changed this in the meantime/u)).toBeTruthy();
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(platform.changes).toEqual([]);
    await waitFor(() => expect(within(gatewayCard()).getByText("Expired")).toBeTruthy());
  });

  it("refuses a change when the license changed while the question was open", async () => {
    const platform = fakePlatform({
      licenses: [
        { id: "lic_1", product: "mcp-gateway", attributes: { plan: "team", status: "active" }, version: 1 },
      ],
    });
    await renderPage("/organization/products", platform);
    fireEvent.click(await screen.findByRole("button", { name: "Cancel the license of MCP Gateway" }));
    const dialog = within(await screen.findByRole("alertdialog"));
    (platform.licenses[0] as StoredLicense).version = 5;
    fireEvent.click(dialog.getByRole("button", { name: "Cancel license" }));
    expect(await screen.findByText(/Someone changed this in the meantime/u)).toBeTruthy();
    expect(platform.licenses[0]?.attributes["status"]).toBe("active");
  });

  it("says that activating keeps an end the operator set", async () => {
    await renderPage(
      "/organization/products",
      fakePlatform({
        licenses: [
          {
            id: "lic_1",
            product: "mcp-gateway",
            attributes: { plan: "team", status: "trial", endsAt: "2027-06-30T00:00:00Z" },
            version: 1,
          },
        ],
      }),
    );
    fireEvent.click(await screen.findByRole("button", { name: "Activate the license of MCP Gateway" }));
    const dialog = within(await screen.findByRole("alertdialog"));
    expect(dialog.getByText(/active license until Jun 30, 2027/u)).toBeTruthy();
  });

  it("changes the plan with the ETag it read", async () => {
    const platform = fakePlatform({
      licenses: [
        { id: "lic_1", product: "mcp-gateway", attributes: { plan: "team", status: "active" }, version: 4 },
      ],
    });
    await renderPage("/organization/products", platform);
    fireEvent.click(await screen.findByRole("button", { name: "Change the plan of MCP Gateway" }));
    const dialog = within(await screen.findByRole("dialog"));
    expect(dialog.getByRole("radio", { name: "Team" }).getAttribute("aria-checked")).toBe("true");
    fireEvent.click(dialog.getByRole("radio", { name: "Enterprise" }));
    fireEvent.click(dialog.getByRole("button", { name: "Change plan" }));
    await waitFor(() => expect(within(gatewayCard()).getByText("Enterprise")).toBeTruthy());
    expect(platform.changes).toEqual([
      expect.objectContaining({
        method: "PATCH",
        body: { data: { type: "licenses", id: "lic_1", attributes: { plan: "enterprise" } } },
        headers: expect.objectContaining({ "if-match": '"4"' }),
      }),
    ]);
  });

  it("sends the same acquisition again when its answer was lost", async () => {
    const platform = fakePlatform({ loseAcquireAnswer: true });
    await renderPage("/organization/products", platform);
    fireEvent.click(await screen.findByRole("button", { name: "Acquire MCP Gateway" }));
    const dialog = within(await screen.findByRole("dialog"));
    fireEvent.click(dialog.getByRole("radio", { name: "Enterprise" }));
    fireEvent.click(dialog.getByRole("button", { name: "Acquire" }));
    fireEvent.click(await dialog.findByRole("button", { name: "Try again" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(platform.changes).toHaveLength(2);
    expect(platform.changes[1]?.body).toEqual(platform.changes[0]?.body);
    expect(platform.changes[1]?.headers["idempotency-key"]).toBe(
      platform.changes[0]?.headers["idempotency-key"],
    );
    expect(platform.licenses).toHaveLength(1);
  });

  it("gives focus back to the button that opened a question", async () => {
    await renderPage(
      "/organization/products",
      fakePlatform({
        licenses: [
          { id: "lic_1", product: "mcp-gateway", attributes: { plan: "team", status: "active" }, version: 1 },
        ],
      }),
    );
    const button = await screen.findByRole("button", { name: "Cancel the license of MCP Gateway" });
    button.focus();
    fireEvent.click(button);
    const dialog = within(await screen.findByRole("alertdialog"));
    fireEvent.click(dialog.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(document.activeElement).toBe(button));
  });

  it("shows the licenses read-only without platform.manage_licenses", async () => {
    await renderPage("/organization/products", fakePlatform(), { ...owner, permissions: [] });
    await screen.findByText("MCP Gateway", { selector: "h2" });
    expect(screen.getByText(/You can see the licenses but not change them/u)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Acquire/u })).toBeNull();
    expect(screen.queryByRole("link", { name: "Products and licenses" })).toBeNull();
  });

  it("speaks German", async () => {
    await renderPage("/organization/products", fakePlatform(), { ...owner, language: "de" });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Produkte und Lizenzen");
    expect(await screen.findByRole("button", { name: "MCP-Gateway erwerben" })).toBeTruthy();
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
    fireEvent.click(await screen.findByRole("radio", { name: "Active" }));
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
    fireEvent.click(screen.getByRole("radio", { name: "Blocked" }));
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
