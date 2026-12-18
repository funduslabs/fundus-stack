import { createPlatformClient, moduleFetch } from "@fundusstack/platform-sdk";
import { PlatformClientProvider } from "@fundusstack/platform-sdk/react";
import { Toaster, TooltipProvider } from "@fundusstack/ui";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { IHostSession } from "./interfaces/IHostSession.ts";
import { HostProvider } from "./providers/HostProvider.tsx";
import { createHostI18n } from "./services/createHostI18n.ts";
import { createHostRouter } from "./services/createHostRouter.ts";
import { testId } from "./testing/testId.ts";

afterEach(cleanup);

/** Every permission the screens look at. */
const ADMIN = [
  "platform.view_directory",
  "platform.manage_service_accounts",
  "platform.view_access",
  "platform.manage_access",
];

/** A request the in-memory platform received. */
interface Received {
  readonly method: string;
  readonly path: string;
  readonly headers: Headers;
  readonly body: unknown;
}

/** A JSON:API resource object of a service account. */
function account(id: string, attributes: Record<string, unknown>) {
  return {
    type: "service-accounts",
    id,
    attributes: { description: "", expiresAt: null, createdAt: "2026-11-01T10:00:00Z", ...attributes },
    relationships: { owner: { data: { type: "users", id: "01900000-0000-7310-8000-000000000000" } } },
  };
}

/** A JSON:API answer. */
function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/vnd.api+json", ...headers },
  });
}

/**
 * The service-account operations of the platform API in memory, enough
 * for the screens: accounts, client credentials, linkage, users, roles, permissions.
 */
function inMemoryPlatform() {
  const received: Received[] = [];
  const accounts = new Map([
    [
      "01900000-0004-7310-8000-000000000000",
      account("01900000-0004-7310-8000-000000000000", {
        name: "ci",
        status: "active",
        updatedAt: "2026-11-01T10:00:00Z",
      }),
    ],
    [
      "01900000-0004-7320-8000-000000000000",
      account("01900000-0004-7320-8000-000000000000", {
        name: "nightly",
        status: "suspended",
        updatedAt: "2026-11-01T10:00:00Z",
      }),
    ],
  ]);
  const credentials = new Map<string, { type: string; id: string; attributes: Record<string, unknown> }>();
  const roles = new Set<string>();
  let version = 1;
  const answer = (method: string, path: string, body: unknown): Response => {
    const base = "/api/platform/v1/organization";
    if (path === `${base}/users`) {
      return json({
        data: [
          {
            type: "users",
            id: "01900000-0000-7310-8000-000000000000",
            attributes: { displayName: "Ada", email: "ada@example.com", status: "active" },
          },
        ],
      });
    }
    if (path === `${base}/roles`) {
      return json({
        data: [
          {
            type: "roles",
            id: "01900000-0002-7616-846d-696e00000000",
            attributes: { name: "Admin", builtIn: "admin" },
          },
          {
            type: "roles",
            id: "01900000-0002-76d6-856d-626572000000",
            attributes: { name: "Member", builtIn: "member" },
          },
        ],
      });
    }
    if (path === `${base}/permissions`) {
      return json({
        data: [
          { type: "permissions", id: "notes.use", attributes: { name: "Use Notes", namespace: "notes" } },
        ],
      });
    }
    if (path === `${base}/service-accounts` && method === "GET")
      return json({ data: [...accounts.values()] });
    if (path === `${base}/service-accounts` && method === "POST") {
      const { attributes } = (body as { data: { attributes: Record<string, unknown> } }).data;
      const created = account("01900000-0004-7330-8000-000000000000", {
        status: "active",
        updatedAt: "2026-12-01T10:00:00Z",
        ...attributes,
      });
      accounts.set("01900000-0004-7330-8000-000000000000", created);
      return json({ data: created }, 201, { etag: `"v${version}"` });
    }
    const item = /^\/api\/platform\/v1\/organization\/service-accounts\/([0-9a-f-]{36})(.*)$/u.exec(path);
    const current = accounts.get(item?.[1] ?? "");
    if (item === null || current === undefined)
      return json({ errors: [{ status: "404", code: "not_found" }] }, 404);
    const [, id, rest] = item;
    if (rest === "" && method === "GET") return json({ data: current }, 200, { etag: `"v${version}"` });
    if (rest === "" && method === "PATCH") {
      const { attributes } = (body as { data: { attributes: Record<string, unknown> } }).data;
      version += 1;
      const updated = {
        ...current,
        attributes: { ...current.attributes, ...attributes, updatedAt: `2026-12-0${version}T10:00:00Z` },
      };
      accounts.set(id ?? "", updated);
      return json({ data: updated }, 200, { etag: `"v${version}"` });
    }
    if (rest === "" && method === "DELETE") {
      accounts.delete(id ?? "");
      return new Response(null, { status: 204 });
    }
    if (rest === "/service-account-credentials" && method === "GET")
      return json({ data: [...credentials.values()] });
    if (rest === "/service-account-credentials" && method === "POST") {
      const { attributes } = (body as { data: { attributes: Record<string, unknown> } }).data;
      const credential = {
        type: "service-account-credentials",
        id: testId(0x1d, credentials.size + 1),
        attributes: { lastUsedAt: null, publicKey: null, createdAt: "2026-12-01T10:00:00Z", ...attributes },
      };
      credentials.set(credential.id, credential);
      return json(
        { data: credential, ...(attributes["kind"] === "key" ? {} : { meta: { secret: "fcs_s3cr3t" } }) },
        201,
      );
    }
    const credential = /^\/service-account-credentials\/([0-9a-f-]{36})$/u.exec(rest ?? "");
    if (credential !== null && method === "DELETE") {
      credentials.delete(credential[1] ?? "");
      return new Response(null, { status: 204 });
    }
    if (rest === "/relationships/roles" && method === "GET") {
      return json({ data: [...roles].map((role) => ({ type: "roles", id: role })) });
    }
    if (rest === "/relationships/roles" && method === "POST") {
      for (const role of (body as { data: { id: string }[] }).data) roles.add(role.id);
      return new Response(null, { status: 204 });
    }
    if (rest === "/relationships/permissions" && method === "GET") return json({ data: [] });
    return json({ errors: [{ status: "404", code: "not_found" }] }, 404);
  };
  const fetch = async (request: Request): Promise<Response> => {
    const url = new URL(request.url);
    const text = await request.text();
    const body: unknown = text === "" ? undefined : JSON.parse(text);
    received.push({ method: request.method, path: url.pathname, headers: request.headers, body });
    return answer(request.method, url.pathname, body);
  };
  return { fetch, received, credentials };
}

async function renderScreens(input: { path: string; permissions?: string[]; language?: "en" | "de" }) {
  const platform = inMemoryPlatform();
  const session: IHostSession = {
    principal: { id: "01900000-0000-7310-8000-000000000000", type: "user", displayName: "Ada" },
    tenant: { id: "01900000-0001-7310-8000-000000000000", name: "Kestrel Logistics" },
    permissions: input.permissions ?? ADMIN,
    language: input.language ?? "en",
  };
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const { router } = createHostRouter({
    queryClient,
    history: createMemoryHistory({ initialEntries: [input.path] }),
  });
  const client = createPlatformClient({
    platformUrl: location.origin,
    transport: moduleFetch(platform.fetch),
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
          signOut: vi.fn<() => void>(),
          events: { subscribe: () => () => {} },
          fetch: (input, init) =>
            platform.fetch(
              new Request(
                new URL(input instanceof Request ? input.url : input.toString(), location.origin),
                init,
              ),
            ),
        }}
      >
        <QueryClientProvider client={queryClient}>
          <PlatformClientProvider
            client={client}
            tenantId="01900000-0001-7310-8000-000000000000"
            principalId="01900000-0000-7310-8000-000000000000"
          >
            <TooltipProvider>
              <RouterProvider router={router} />
              <Toaster />
            </TooltipProvider>
          </PlatformClientProvider>
        </QueryClientProvider>
      </HostProvider>,
    );
  });
  return { ...platform, router, queryClient };
}

/** Types into the input of a labelled field. */
function fill(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label, { exact: false }), { target: { value } });
}

/** The dialog that is open. */
async function openDialog(): Promise<HTMLElement> {
  return await screen.findByRole("dialog");
}

describe("service account screens", () => {
  it("lists the service accounts with status and owner and is accessible", async () => {
    await renderScreens({ path: "/organization/service-accounts" });

    const table = await screen.findByRole("table", { name: "Service accounts of Kestrel Logistics" });
    expect(within(table).getByRole("link", { name: "ci" }).getAttribute("href")).toBe(
      "/organization/service-accounts/01900000-0004-7310-8000-000000000000",
    );
    expect(within(table).getByText("Active")).toBeTruthy();
    expect(within(table).getByText("Suspended")).toBeTruthy();
    await waitFor(() => expect(within(table).getAllByText("Ada")).toHaveLength(2));
    const navigation = screen.getByRole("navigation", { name: "Main" });
    expect(within(navigation).getByRole("link", { name: "Service accounts" }).getAttribute("href")).toBe(
      "/organization/service-accounts",
    );
    const { violations } = await axe.run(document.body, { rules: { "color-contrast": { enabled: false } } });
    expect(violations.map((violation) => violation.id)).toEqual([]);
  });

  it("creates a service account owned by the signed-in user and opens it", async () => {
    const { received, router } = await renderScreens({ path: "/organization/service-accounts" });

    fireEvent.click(await screen.findByRole("button", { name: "Create service account" }));
    await openDialog();
    fill("Name", "deploy");
    fireEvent.click(screen.getByRole("button", { name: "Create" }));

    expect(await screen.findByRole("heading", { level: 1, name: "deploy" })).toBeTruthy();
    expect(router.state.location.pathname).toBe(
      "/organization/service-accounts/01900000-0004-7330-8000-000000000000",
    );
    const created = received.find((request) => request.method === "POST");
    expect(created?.headers.get("idempotency-key")).toMatch(/^[0-9a-f-]{36}$/u);
    expect(created?.body).toEqual({
      data: {
        type: "service-accounts",
        attributes: { name: "deploy" },
        relationships: { owner: { data: { type: "users", id: "01900000-0000-7310-8000-000000000000" } } },
      },
    });
  });

  it("creates a client secret, shows it once and revokes it", async () => {
    const { received, credentials, queryClient } = await renderScreens({
      path: "/organization/service-accounts/01900000-0004-7310-8000-000000000000",
    });

    fireEvent.click(await screen.findByRole("button", { name: "Create secret" }));
    const form = await openDialog();
    fill("Name", "pipeline");
    fireEvent.click(within(form).getByRole("button", { name: "Create secret" }));

    const secret = await screen.findByLabelText("Secret");
    expect((secret as HTMLInputElement).value).toBe("fcs_s3cr3t");
    expect(document.activeElement).toBe(secret);
    // Neither query nor mutation cache of the shared client holds the secret.
    expect(
      JSON.stringify([
        queryClient
          .getQueryCache()
          .getAll()
          .map((query) => query.state.data),
        queryClient
          .getMutationCache()
          .getAll()
          .map((mutation) => mutation.state.data),
      ]),
    ).not.toContain("fcs_s3cr3t");
    const { violations } = await axe.run(document.body, { rules: { "color-contrast": { enabled: false } } });
    expect(violations.map((violation) => violation.id)).toEqual([]);
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(document.body.textContent).not.toContain("fcs_s3cr3t");

    fireEvent.click(await screen.findByRole("button", { name: "Revoke pipeline" }));
    const confirm = await screen.findByRole("alertdialog");
    fireEvent.click(within(confirm).getByRole("button", { name: "Revoke" }));

    await waitFor(() => expect(credentials.size).toBe(0));
    expect(
      received.some(
        (request) =>
          request.method === "DELETE" &&
          request.path.endsWith("/service-account-credentials/01900000-001d-7000-9000-000000000001"),
      ),
    ).toBe(true);
    expect(await screen.findByText("No client credentials")).toBeTruthy();
  });

  it("registers a public key and refuses a private one before sending it", async () => {
    const { received, credentials } = await renderScreens({
      path: "/organization/service-accounts/01900000-0004-7310-8000-000000000000",
    });
    const key = {
      kty: "EC",
      crv: "P-256",
      x: "f83OJ3D2xF1Bg8vub9tLe1gHMzV76e8Tus9uPHvRVEU",
      y: "x_FEzRu9m36HLN_tue659LNpXW6pCyStikYjKIWI5a0",
    };

    fireEvent.click(await screen.findByRole("button", { name: "Register public key" }));
    const form = await openDialog();
    fill("Name", "ci");
    fill("Public key (JWK)", JSON.stringify({ ...key, d: "jpsQnnGQmL-YBIffH1136cspYG6-0iY7X1fCE9-E9LI" }));
    fireEvent.click(within(form).getByRole("button", { name: "Register key" }));
    expect(await within(form).findByText(/without its private members/u)).toBeTruthy();
    expect(received.some((request) => request.method === "POST")).toBe(false);

    fill("Public key (JWK)", JSON.stringify(key));
    fireEvent.click(within(form).getByRole("button", { name: "Register key" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(received.find((request) => request.method === "POST")?.body).toEqual({
      data: { type: "service-account-credentials", attributes: { kind: "key", name: "ci", publicKey: key } },
    });
    expect(credentials.size).toBe(1);
    expect(await screen.findByText("Public key")).toBeTruthy();
    expect(screen.queryByLabelText("Secret")).toBeNull();
  });

  it("returns focus to the opener, or to Create secret once the row is gone", async () => {
    await renderScreens({ path: "/organization/service-accounts/01900000-0004-7310-8000-000000000000" });

    const create = await screen.findByRole("button", { name: "Create secret" });
    create.focus();
    fireEvent.click(create);
    fireEvent.click(within(await openDialog()).getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(document.activeElement).toBe(create));

    fireEvent.click(create);
    fill("Name", "pipeline");
    fireEvent.click(within(await openDialog()).getByRole("button", { name: "Create secret" }));
    fireEvent.click(await screen.findByRole("button", { name: "Done" }));
    const revoke = await screen.findByRole("button", { name: "Revoke pipeline" });
    fireEvent.click(revoke);
    fireEvent.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Revoke" }));
    await screen.findByText("No client credentials");
    await waitFor(() => expect(document.activeElement).toBe(create));
  });

  it("suspends the account with the ETag it was read with, and reactivates it", async () => {
    const { received } = await renderScreens({
      path: "/organization/service-accounts/01900000-0004-7310-8000-000000000000",
    });

    fireEvent.click(await screen.findByRole("button", { name: "Suspend" }));
    const confirm = await screen.findByRole("alertdialog");
    fireEvent.click(within(confirm).getByRole("button", { name: "Suspend" }));

    expect(await screen.findByRole("button", { name: "Reactivate" })).toBeTruthy();
    const patch = received.find((request) => request.method === "PATCH");
    expect(patch?.headers.get("if-match")).toBe('"v1"');
    expect(patch?.body).toEqual({
      data: {
        type: "service-accounts",
        id: "01900000-0004-7310-8000-000000000000",
        attributes: { status: "suspended" },
      },
    });

    fireEvent.click(screen.getByRole("button", { name: "Reactivate" }));
    expect(await screen.findByRole("button", { name: "Suspend" })).toBeTruthy();
  });

  it("deletes the account and returns to the list", async () => {
    const { router } = await renderScreens({
      path: "/organization/service-accounts/01900000-0004-7320-8000-000000000000",
    });

    fireEvent.click(await screen.findByRole("button", { name: "Delete" }));
    const confirm = await screen.findByRole("alertdialog");
    fireEvent.click(within(confirm).getByRole("button", { name: "Delete" }));

    await waitFor(() => expect(router.state.location.pathname).toBe("/organization/service-accounts"));
    const table = await screen.findByRole("table", { name: "Service accounts of Kestrel Logistics" });
    await waitFor(() => expect(within(table).queryByRole("link", { name: "nightly" })).toBeNull());
  });

  it("gives the account a role and never offers the member role", async () => {
    const { received } = await renderScreens({
      path: "/organization/service-accounts/01900000-0004-7310-8000-000000000000",
    });

    expect(await screen.findByText("No roles given directly.")).toBeTruthy();
    fireEvent.click(screen.getByRole("combobox", { name: "Role to add" }));
    const listbox = await screen.findByRole("listbox");
    expect(within(listbox).queryByText("Member")).toBeNull();
    fireEvent.click(within(listbox).getByText("Admin"));
    fireEvent.click(screen.getAllByRole("button", { name: "Add" })[0] as HTMLElement);

    expect(await screen.findByRole("button", { name: "Remove Admin" })).toBeTruthy();
    expect(
      received.find((request) => request.method === "POST" && request.path.endsWith("/relationships/roles"))
        ?.body,
    ).toEqual({ data: [{ type: "roles", id: "01900000-0002-7616-846d-696e00000000" }] });
  });

  it("hides what needs permissions the user does not hold", async () => {
    await renderScreens({
      path: "/organization/service-accounts/01900000-0004-7310-8000-000000000000",
      permissions: ["platform.view_directory"],
    });

    expect(await screen.findByRole("heading", { level: 1, name: "ci" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Suspend" })).toBeNull();
    expect(screen.queryByRole("heading", { name: "Client credentials" })).toBeNull();
    expect(screen.queryByRole("heading", { name: "Roles and permissions" })).toBeNull();
    const navigation = screen.getByRole("navigation", { name: "Main" });
    expect(within(navigation).queryByRole("link", { name: "Service accounts" })).toBeNull();
  });

  it("speaks German", async () => {
    await renderScreens({ path: "/organization/service-accounts", language: "de" });

    expect(await screen.findByRole("heading", { level: 1, name: "Dienstkonten" })).toBeTruthy();
    expect(await screen.findByText("Gesperrt")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Dienstkonto erstellen" })).toBeTruthy();
  });
});
