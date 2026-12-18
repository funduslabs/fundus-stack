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

const API = "/api/platform/v1/organization";
const ADMIN = ["platform.view_directory", "platform.manage_users", "platform.manage_organization"];

/** A request the fake platform received. */
interface Received {
  readonly method: string;
  readonly path: string;
  readonly headers: Headers;
  readonly body: unknown;
}

interface Answer {
  readonly status: number;
  readonly body?: unknown;
  readonly etag?: string;
}

/** A platform API that answers from a table of `METHOD /path` (without query) and records requests. */
function fakePlatform(answers: Record<string, Answer | ((request: Received) => Answer)>) {
  const received: Received[] = [];
  const send = async (request: Request) => {
    const url = new URL(request.url);
    const text = await request.text();
    const entry: Received = {
      method: request.method,
      path: `${url.pathname}${url.search}`,
      headers: request.headers,
      body: text === "" ? undefined : JSON.parse(text),
    };
    received.push(entry);
    const found = answers[`${request.method} ${url.pathname}`];
    const answer = typeof found === "function" ? found(entry) : (found ?? { status: 404, body: notFound });
    const headers = new Headers({ "content-type": "application/vnd.api+json" });
    if (answer.etag !== undefined) headers.set("etag", answer.etag);
    return new Response(answer.body === undefined ? null : JSON.stringify(answer.body), {
      status: answer.status,
      headers,
    });
  };
  return { received, fetch: createPlatformFetch({ send }) };
}

const notFound = { errors: [{ status: "404", code: "not_found", detail: "Not found." }] };

function user(id: string, attributes: Record<string, unknown> = {}) {
  return {
    type: "users",
    id,
    attributes: {
      email: `${id}@kestrel.test`,
      displayName: id === "01900000-0000-7616-8461-000000000000" ? "Ada" : "Bob",
      locale: "en",
      status: "active",
      breakGlass: false,
      externalId: null,
      managedBy: null,
      mfaEnabled: true,
      lastSignInAt: "2026-11-30T09:00:00Z",
      createdAt: "2026-11-01T09:00:00Z",
      updatedAt: "2026-11-01T09:00:00Z",
      ...attributes,
    },
  };
}

const organization = {
  type: "organizations",
  id: "01900000-0001-7310-8000-000000000000",
  attributes: {
    name: "Kestrel Logistics",
    slug: "kestrel",
    host: "kestrel.example.com",
    status: "active",
    defaultLocale: "en",
    settings: { security: { mfaRequired: false } },
  },
};

const usersList = {
  data: [user("01900000-0000-7616-8461-000000000000"), user("01900000-0000-7626-8f62-000000000000")],
  links: {},
};
const invitationsList = {
  data: [
    {
      type: "invitations",
      id: "01900000-0010-7310-8000-000000000000",
      attributes: {
        email: "carol@kestrel.test",
        status: "pending",
        expiresAt: "2026-12-09T09:00:00Z",
        createdAt: "2026-12-02T09:00:00Z",
      },
    },
  ],
  links: {},
};

async function renderPage(input: {
  path: string;
  permissions: readonly string[];
  answers: Parameters<typeof fakePlatform>[0];
  language?: "en" | "de";
}) {
  const session: IHostSession = {
    principal: { id: "01900000-0000-7616-8461-000000000000", type: "user", displayName: "Ada" },
    tenant: { id: "01900000-0001-7310-8000-000000000000", name: "Kestrel Logistics" },
    permissions: input.permissions,
    language: input.language ?? "en",
  };
  const platform = fakePlatform(input.answers);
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
          fetch: platform.fetch,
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
  return { ...platform, router };
}

async function expectAccessible() {
  const { violations } = await axe.run(document.body, { rules: { "color-contrast": { enabled: false } } });
  expect(violations.map((violation) => `${violation.id}: ${violation.help}`)).toEqual([]);
}

/** Opens the table's filter menu and checks the option `name`. */
async function pickFilter(name: string) {
  fireEvent.keyDown(screen.getByRole("button", { name: "Filter" }), { key: "Enter" });
  fireEvent.click(await screen.findByRole("menuitemcheckbox", { name }));
  fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
}

describe("users", () => {
  it("lists users and, for an admin, the invite button and pending invitations", async () => {
    const { received } = await renderPage({
      path: "/organization/users",
      permissions: ADMIN,
      answers: {
        [`GET ${API}/users`]: { status: 200, body: usersList },
        [`GET ${API}/invitations`]: { status: 200, body: invitationsList },
      },
    });
    expect(await screen.findByRole("link", { name: "Bob" })).toHaveProperty(
      "href",
      expect.stringContaining("/organization/users/01900000-0000-7626-8f62-000000000000"),
    );
    expect(screen.getByRole("heading", { level: 1, name: "Users" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Invite user" })).toBeTruthy();
    expect(await screen.findByText("carol@kestrel.test")).toBeTruthy();
    expect(received.find((request) => request.path.startsWith(`${API}/users?`))?.path).toContain(
      "sort=displayName",
    );
    await expectAccessible();
  });

  it("shows a member the directory read-only, without invitations", async () => {
    const { received } = await renderPage({
      path: "/organization/users",
      permissions: ["platform.view_directory"],
      answers: { [`GET ${API}/users`]: { status: 200, body: usersList } },
    });
    await screen.findByRole("link", { name: "Bob" });
    expect(screen.queryByRole("button", { name: "Invite user" })).toBeNull();
    expect(screen.queryByText("Pending invitations")).toBeNull();
    expect(received.some((request) => request.path.startsWith(`${API}/invitations`))).toBe(false);
  });

  it("says so when the platform does not show the directory", async () => {
    await renderPage({ path: "/organization/users", permissions: [], answers: {} });
    expect(await screen.findByText("No access to users")).toBeTruthy();
  });

  it("filters by search and status on the server", async () => {
    const { received } = await renderPage({
      path: "/organization/users",
      permissions: ["platform.view_directory"],
      answers: { [`GET ${API}/users`]: { status: 200, body: usersList } },
    });
    await screen.findByRole("link", { name: "Bob" });
    fireEvent.change(screen.getByRole("searchbox", { name: "Search by name or email" }), {
      target: { value: "bo" },
    });
    await pickFilter("Deactivated");
    await waitFor(() =>
      expect(
        received.some(
          (request) =>
            request.path.includes("filter[search]=bo") && request.path.includes("filter[status]=deactivated"),
        ),
      ).toBe(true),
    );
  });

  it("invites by email with an idempotency key and shows a refusal at the field", async () => {
    let calls = 0;
    const { received } = await renderPage({
      path: "/organization/users",
      permissions: ADMIN,
      answers: {
        [`GET ${API}/users`]: { status: 200, body: usersList },
        [`GET ${API}/invitations`]: { status: 200, body: invitationsList },
        [`POST ${API}/invitations`]: () =>
          ++calls === 1
            ? {
                status: 409,
                body: { errors: [{ status: "409", code: "already_invited", detail: "Invited." }] },
              }
            : { status: 201, body: { data: invitationsList.data[0] }, etag: '"1"' },
      },
    });
    fireEvent.click(await screen.findByRole("button", { name: "Invite user" }));
    const dialog = await screen.findByRole("dialog", { name: "Invite a user" });
    fireEvent.change(within(dialog).getByRole("textbox", { name: /Email/u }), {
      target: { value: "carol@kestrel.test" },
    });
    fireEvent.click(within(dialog).getByRole("button", { name: "Send invitation" }));
    expect(await within(dialog).findByText("This address already has a pending invitation.")).toBeTruthy();
    fireEvent.click(within(dialog).getByRole("button", { name: "Send invitation" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    const posts = received.filter((request) => request.method === "POST");
    expect(posts[1]?.body).toEqual({
      data: { type: "invitations", attributes: { email: "carol@kestrel.test" } },
    });
    expect(posts[0]?.headers.get("idempotency-key")).not.toEqual(posts[1]?.headers.get("idempotency-key"));
  });

  it("revokes an invitation with the ETag of the invitation", async () => {
    const { received } = await renderPage({
      path: "/organization/users",
      permissions: ADMIN,
      answers: {
        [`GET ${API}/users`]: { status: 200, body: usersList },
        [`GET ${API}/invitations`]: { status: 200, body: invitationsList },
        [`GET ${API}/invitations/01900000-0010-7310-8000-000000000000`]: {
          status: 200,
          body: { data: invitationsList.data[0] },
          etag: '"7"',
        },
        [`PATCH ${API}/invitations/01900000-0010-7310-8000-000000000000`]: {
          status: 200,
          body: { data: invitationsList.data[0] },
        },
      },
    });
    fireEvent.click(
      await screen.findByRole("button", { name: "Revoke the invitation to carol@kestrel.test" }),
    );
    const confirm = await screen.findByRole("alertdialog", { name: "Revoke this invitation?" });
    fireEvent.click(within(confirm).getByRole("button", { name: "Revoke" }));
    await waitFor(() => expect(received.some((request) => request.method === "PATCH")).toBe(true));
    const patch = received.find((request) => request.method === "PATCH");
    expect(patch?.headers.get("if-match")).toBe('"7"');
    expect(patch?.body).toEqual({
      data: {
        type: "invitations",
        id: "01900000-0010-7310-8000-000000000000",
        attributes: { status: "revoked" },
      },
    });
  });
});

describe("a user", () => {
  const bob = { status: 200, body: { data: user("01900000-0000-7626-8f62-000000000000") }, etag: '"3"' };
  const sessions = {
    status: 200,
    body: {
      data: [
        {
          type: "sessions",
          id: "01900000-0007-7310-8000-000000000000",
          attributes: {
            method: "email_code",
            current: false,
            lastActiveAt: "2026-12-01T09:00:00Z",
            userAgent: "Firefox",
            ipAddress: "192.0.2.0",
            createdAt: "2026-12-01T08:00:00Z",
          },
        },
      ],
      links: {},
    },
  };

  it("shows the profile and credentials, and deactivates with If-Match", async () => {
    const { received } = await renderPage({
      path: "/organization/users/01900000-0000-7626-8f62-000000000000",
      permissions: ADMIN,
      answers: {
        [`GET ${API}/users/01900000-0000-7626-8f62-000000000000`]: bob,
        [`GET ${API}/users/01900000-0000-7626-8f62-000000000000/mfa-factors`]: {
          status: 200,
          body: { data: [], links: {} },
        },
        [`GET ${API}/users/01900000-0000-7626-8f62-000000000000/sessions`]: sessions,
        [`PATCH ${API}/users/01900000-0000-7626-8f62-000000000000`]: {
          status: 200,
          body: { data: user("01900000-0000-7626-8f62-000000000000", { status: "deactivated" }) },
          etag: '"4"',
        },
      },
    });
    expect(await screen.findByRole("heading", { level: 1, name: "Bob" })).toBeTruthy();
    expect(await screen.findByText("Firefox")).toBeTruthy();
    expect(screen.getByText("No authenticator app set up.")).toBeTruthy();
    await expectAccessible();
    fireEvent.click(screen.getByRole("button", { name: "Deactivate" }));
    const confirm = await screen.findByRole("alertdialog", { name: "Deactivate Bob?" });
    fireEvent.click(within(confirm).getByRole("button", { name: "Deactivate" }));
    await waitFor(() => expect(received.some((request) => request.method === "PATCH")).toBe(true));
    const patch = received.find((request) => request.method === "PATCH");
    expect(patch?.headers.get("if-match")).toBe('"3"');
    expect(patch?.body).toEqual({
      data: {
        type: "users",
        id: "01900000-0000-7626-8f62-000000000000",
        attributes: { status: "deactivated" },
      },
    });
  });

  it("leaves out the authenticator apps the platform refuses on one's own page", async () => {
    const self = "01900000-0000-7616-8461-000000000000";
    await renderPage({
      path: `/organization/users/${self}`,
      permissions: ["platform.view_directory"],
      answers: {
        [`GET ${API}/users/${self}`]: { status: 200, body: { data: user(self) }, etag: '"1"' },
        [`GET ${API}/users/${self}/mfa-factors`]: {
          status: 403,
          body: { errors: [{ status: "403", code: "permission_missing" }] },
        },
        [`GET ${API}/users/${self}/sessions`]: sessions,
      },
    });
    expect(await screen.findByText("Firefox")).toBeTruthy();
    await waitFor(() => expect(screen.queryByText("Authenticator apps")).toBeNull());
  });

  it("deletes a user and goes back to the list", async () => {
    const { received, router } = await renderPage({
      path: "/organization/users/01900000-0000-7626-8f62-000000000000",
      permissions: ADMIN,
      answers: {
        [`GET ${API}/users/01900000-0000-7626-8f62-000000000000`]: bob,
        [`DELETE ${API}/users/01900000-0000-7626-8f62-000000000000`]: { status: 204 },
        [`GET ${API}/users`]: { status: 200, body: usersList },
        [`GET ${API}/invitations`]: { status: 200, body: invitationsList },
      },
    });
    fireEvent.click(await screen.findByRole("button", { name: "Delete user" }));
    const confirm = await screen.findByRole("alertdialog", { name: "Delete Bob?" });
    fireEvent.click(within(confirm).getByRole("button", { name: "Delete user" }));
    await waitFor(() => expect(router.state.location.pathname).toBe("/organization/users"));
    expect(received.find((request) => request.method === "DELETE")?.headers.get("if-match")).toBe('"3"');
  });

  it("is read-only for a member and leaves out what the platform does not show", async () => {
    await renderPage({
      path: "/organization/users/01900000-0000-7626-8f62-000000000000",
      permissions: ["platform.view_directory"],
      answers: { [`GET ${API}/users/01900000-0000-7626-8f62-000000000000`]: bob },
    });
    expect(await screen.findByRole("heading", { level: 1, name: "Bob" })).toBeTruthy();
    await waitFor(() => expect(screen.queryByText("Loading…")).toBeNull());
    expect(screen.queryByRole("button", { name: "Deactivate" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Delete user" })).toBeNull();
    expect(screen.queryByText("Sessions")).toBeNull();
    expect(screen.queryByText("Authenticator apps")).toBeNull();
  });

  it("requests nothing for an id that is not a user id", async () => {
    const { received } = await renderPage({
      path: "/organization/users/01900000-0000-7626-8f62-000000000000%2F..%2Fusr_ada",
      permissions: ADMIN,
      answers: {
        [`GET ${API}/users/01900000-0000-7616-8461-000000000000`]: {
          status: 200,
          body: { data: user("01900000-0000-7616-8461-000000000000") },
        },
      },
    });
    expect(await screen.findByRole("heading", { level: 1, name: "User not found" })).toBeTruthy();
    expect(received.some((request) => request.path.startsWith(`${API}/users/`))).toBe(false);
  });

  it("is not found when the platform does not show it", async () => {
    await renderPage({
      path: "/organization/users/01900000-0000-7780-8000-000000000000",
      permissions: ADMIN,
      answers: {},
    });
    expect(await screen.findByRole("heading", { level: 1, name: "User not found" })).toBeTruthy();
  });
});

describe("pages of a collection", () => {
  it("reads the next page of the same collection and ignores a link elsewhere", async () => {
    const page = (id: string, next: string | null) => ({
      status: 200,
      body: {
        data: [
          {
            ...invitationsList.data[0],
            id,
            attributes: { ...invitationsList.data[0]?.attributes, email: `${id}@kestrel.test` },
          },
        ],
        links: { next },
      },
    });
    const { received } = await renderPage({
      path: "/organization/users",
      permissions: ADMIN,
      answers: {
        [`GET ${API}/users`]: { status: 200, body: usersList },
        [`GET ${API}/invitations`]: (request) =>
          request.path.includes("page%5Bafter%5D=c1")
            ? page("01900000-0010-7320-8000-000000000000", `${API}/users?page[after]=c2`)
            : page(
                "01900000-0010-7310-8000-000000000000",
                `${API}/invitations?page[after]=c1&filter[status]=accepted`,
              ),
      },
    });
    fireEvent.click(await screen.findByRole("button", { name: "Show more invitations" }));
    expect(await screen.findByText("01900000-0010-7320-8000-000000000000@kestrel.test")).toBeTruthy();
    expect(screen.getByText("01900000-0010-7310-8000-000000000000@kestrel.test")).toBeTruthy();
    const second = received.find((request) => request.path.includes("page%5Bafter%5D=c1"));
    // The filter and sort of the first request, not those of the link.
    expect(second?.path).toContain("filter%5Bstatus%5D=pending");
    expect(screen.queryByRole("button", { name: "Show more invitations" })).toBeNull();
  });
});

describe("organization settings", () => {
  const read = { status: 200, body: { data: organization }, etag: '"9"' };

  it("saves name, language and MFA with If-Match", async () => {
    const { received } = await renderPage({
      path: "/organization/settings",
      permissions: ADMIN,
      answers: {
        [`GET ${API}`]: read,
        [`PATCH ${API}`]: { status: 200, body: { data: organization }, etag: '"10"' },
      },
    });
    const name = await screen.findByRole("textbox", { name: /Name/u });
    fireEvent.change(name, { target: { value: "Kestrel Freight" } });
    fireEvent.click(screen.getByRole("radio", { name: "German" }));
    fireEvent.click(screen.getByRole("switch", { name: /Require an authenticator app/u }));
    await expectAccessible();
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(received.some((request) => request.method === "PATCH")).toBe(true));
    const patch = received.find((request) => request.method === "PATCH");
    expect(patch?.headers.get("if-match")).toBe('"9"');
    expect(patch?.body).toEqual({
      data: {
        type: "organizations",
        id: "01900000-0001-7310-8000-000000000000",
        attributes: {
          name: "Kestrel Freight",
          defaultLocale: "de",
          settings: { security: { mfaRequired: true } },
        },
      },
    });
  });

  it("is read-only without platform.manage_organization, in German", async () => {
    await renderPage({
      path: "/organization/settings",
      permissions: ["platform.view_directory"],
      answers: { [`GET ${API}`]: read },
      language: "de",
    });
    expect(await screen.findByRole("heading", { level: 1, name: "Organisationseinstellungen" })).toBeTruthy();
    expect((screen.getByRole("textbox", { name: /Name/u }) as HTMLInputElement).disabled).toBe(true);
    expect(screen.queryByRole("button", { name: "Änderungen speichern" })).toBeNull();
  });
});

describe("navigation", () => {
  it("lists the organisation's pages the user holds the permission for, inside the organisation", async () => {
    await renderPage({ path: "/organization/users", permissions: ["platform.view_directory"], answers: {} });
    expect(screen.getByRole("link", { name: "Users" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Organization settings" })).toBeNull();
    cleanup();
    await renderPage({ path: "/organization/users", permissions: ADMIN, answers: {} });
    expect(screen.getByRole("link", { name: "Organization settings" })).toBeTruthy();
  });
});
