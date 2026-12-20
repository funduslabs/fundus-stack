// @vitest-environment jsdom
import { keepPreviousData, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { createElement, type ReactNode } from "react";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { createPlatformClient, moduleFetch } from "@fundusstack/platform-sdk";
import {
  PlatformClientProvider,
  platformQueryKey,
  useApplication,
  useApplications,
  useCustomerModule,
  useCustomerModules,
  useCertificateAuthority,
  useCustomerService,
  useCustomerServices,
  useLocalModules,
  useModules,
  usePermission,
  usePermissionAssignees,
  usePermissions,
  usePlatformClient,
  useRole,
  useRoleAssignees,
  useRoles,
  useServiceAccount,
  useServiceAccountPermissions,
  useServiceAccountRoles,
  useServiceAccountCredentials,
  useServiceAccounts,
  useTeam,
  useTeamMembers,
  useTeams,
  useUser,
  useUsers,
  useWebhookDeliveries,
  useIdentityProvider,
  useIdentityProviders,
  useWebhookSubscription,
  useWebhookSubscriptions,
} from "@fundusstack/platform-sdk/react";

/** The platform the module runs on: the page's own origin. */
const PLATFORM_URL = location.origin;

/** Serves the platform; a request it does not answer fails the test. */
const server = setupServer();
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

/** The organisation resources the list and item hooks read, by path segment. */
const RESOURCES: Readonly<Record<string, { readonly type: string; readonly id: string }>> = {
  applications: { type: "applications", id: "01900000-0011-7310-8000-000000000000" },
  permissions: { type: "permissions", id: "mcp-gateway.use" },
  roles: { type: "roles", id: "01900000-0002-7310-8000-000000000000" },
  "service-accounts": { type: "service-accounts", id: "01900000-0004-7310-8000-000000000000" },
  teams: { type: "teams", id: "01900000-0003-7310-8000-000000000000" },
  "customer-services": { type: "customer-services", id: "01900000-0005-7310-8000-000000000000" },
  modules: { type: "modules", id: "01900000-0006-7310-8000-000000000000" },
  "customer-modules": { type: "customer-modules", id: "01900000-0007-7310-8000-000000000000" },
};

/** The module the host registered in its own configuration. */
const LOCAL_MODULE = { type: "local-modules", id: "01900000-0008-7310-8000-000000000000" };

/** The JSON:API answer of the platform to one request. */
function answerTo(url: URL): unknown {
  if (url.pathname === "/api/platform/v1/identity-providers")
    return {
      data: [
        {
          type: "identity-providers",
          id: "01900000-000f-7330-8000-000000000000",
          attributes: { name: "Kestrel ID" },
        },
      ],
    };
  if (url.pathname === "/api/platform/v1/identity-providers/01900000-000f-7330-8000-000000000000")
    return {
      data: {
        type: "identity-providers",
        id: "01900000-000f-7330-8000-000000000000",
        attributes: { name: "Kestrel ID" },
      },
    };
  if (url.pathname === "/api/platform/v1/webhook-subscriptions")
    return {
      data: [
        {
          type: "webhook-subscriptions",
          id: "01900000-000f-7310-8000-000000000000",
          attributes: { status: "active" },
        },
      ],
    };
  if (url.pathname === "/api/platform/v1/webhook-subscriptions/01900000-000f-7310-8000-000000000000")
    return {
      data: {
        type: "webhook-subscriptions",
        id: "01900000-000f-7310-8000-000000000000",
        attributes: { status: "active" },
      },
    };
  if (url.pathname === "/api/platform/v1/webhook-deliveries") {
    return {
      data: [
        {
          type: "webhook-deliveries",
          id: "01900000-000e-7310-8000-000000000000",
          attributes: { status: "succeeded" },
          relationships: {
            subscription: {
              data: { type: "webhook-subscriptions", id: "01900000-000f-7310-8000-000000000000" },
            },
            redeliveryOf: { data: null },
          },
        },
      ],
    };
  }
  if (url.pathname === "/api/platform/v1/organization/certificate-authority")
    return {
      data: {
        type: "certificate-authorities",
        id: "01900000-0001-7413-8100-000000000000",
        attributes: { certificate: "-----BEGIN CERTIFICATE-----" },
      },
    };
  if (url.pathname === "/api/platform/v1/auth/local-modules")
    return { data: [{ ...LOCAL_MODULE, attributes: { name: "local-modules" } }], links: { next: null } };
  const path = url.pathname.replace("/api/platform/v1/organization", "");
  if (path === "/users") {
    return url.searchParams.get("page[after]") === "c2"
      ? {
          data: [{ type: "users", id: "01900000-0000-7320-8000-000000000000", attributes: {} }],
          links: { next: null },
        }
      : {
          data: [
            { type: "users", id: "01900000-0000-7310-8000-000000000000", attributes: { displayName: "Ada" } },
          ],
          links: { next: "/api/platform/v1/organization/users?page%5Bafter%5D=c2" },
        };
  }
  if (path === "/users/01900000-0000-7310-8000-000000000000")
    return {
      data: { type: "users", id: "01900000-0000-7310-8000-000000000000", attributes: { displayName: "Ada" } },
    };
  if (path === "/applications/01900000-0011-7310-8000-000000000000") {
    return {
      data: {
        type: "applications",
        id: "01900000-0011-7310-8000-000000000000",
        attributes: { clientName: "Claude" },
      },
    };
  }
  if (path === "/teams/01900000-0003-7310-8000-000000000000/relationships/members")
    return { data: [{ type: "users", id: "01900000-0000-7310-8000-000000000000" }] };
  if (path === "/roles/01900000-0002-7310-8000-000000000000/relationships/assignees")
    return { data: [{ type: "users", id: "01900000-0000-7310-8000-000000000000" }] };
  if (path === "/service-accounts/01900000-0004-7310-8000-000000000000/service-account-credentials") {
    return {
      data: [
        {
          type: "service-account-credentials",
          id: "01900000-001d-7310-8000-000000000000",
          attributes: { name: "deploy" },
        },
      ],
    };
  }
  if (path === "/service-accounts/01900000-0004-7310-8000-000000000000/relationships/roles")
    return { data: [{ type: "roles", id: "01900000-0002-7310-8000-000000000000" }] };
  if (path === "/service-accounts/01900000-0004-7310-8000-000000000000/relationships/permissions") {
    return { data: [{ type: "permissions", id: "mcp-gateway.use" }] };
  }
  if (path === "/permissions/mcp-gateway.use/relationships/assignees")
    return { data: [{ type: "teams", id: "01900000-0003-7310-8000-000000000000" }] };
  const [, segment = "", id] = path.split("/");
  const resource = RESOURCES[segment];
  if (resource !== undefined && id === undefined)
    return { data: [{ ...resource, attributes: { name: segment } }], links: { next: null } };
  if (resource !== undefined && id === resource.id)
    return { data: { ...resource, attributes: { name: segment } } };
  return undefined;
}

/** Renders the hooks under a fresh query client and a client whose `fetch` is the in-memory platform. */
function setup(
  principalId = "01900000-0000-7310-8000-000000000000",
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } }),
): {
  wrapper: (props: { children: ReactNode }) => ReactNode;
  requests: URL[];
  queryClient: QueryClient;
} {
  const requests: URL[] = [];
  server.use(
    http.all(`${PLATFORM_URL}/api/platform/v1/*`, ({ request }) => {
      const url = new URL(request.url);
      requests.push(url);
      const body = answerTo(url);
      return body === undefined
        ? new HttpResponse(null, { status: 404 })
        : new HttpResponse(JSON.stringify(body), {
            headers: { "content-type": "application/vnd.api+json", etag: '"e1"' },
          });
    }),
  );
  const client = createPlatformClient({
    platformUrl: PLATFORM_URL,
    transport: moduleFetch((request) => fetch(request)),
  });
  const wrapper = ({ children }: { children: ReactNode }): ReactNode =>
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(
        PlatformClientProvider,
        { client, tenantId: "01900000-0001-7413-8100-000000000000", principalId },
        children,
      ),
    );
  return { wrapper, requests, queryClient };
}

describe("@fundusstack/platform-sdk/react", () => {
  it("reads a list page by page", async () => {
    const { wrapper } = setup();
    const { result } = renderHook(() => useUsers({ filter: { status: ["active"] } }), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.hasNextPage).toBe(true);
    await act(() => result.current.fetchNextPage());

    await waitFor(() => expect(result.current.data?.pages).toHaveLength(2));
    expect(result.current.data?.pages.flatMap((page) => page.items)).toEqual([
      { id: "01900000-0000-7310-8000-000000000000", displayName: "Ada" },
      { id: "01900000-0000-7320-8000-000000000000" },
    ]);
    expect(result.current.hasNextPage).toBe(false);
  });

  it("reads single resources and waits while the id is undefined", async () => {
    const { wrapper, requests } = setup();
    const { result, rerender } = renderHook(({ id }: { id: string | undefined }) => useApplication(id), {
      wrapper,
      initialProps: { id: undefined as string | undefined },
    });

    expect(result.current.fetchStatus).toBe("idle");
    expect(requests).toHaveLength(0);
    rerender({ id: "01900000-0011-7310-8000-000000000000" });

    await waitFor(() =>
      expect(result.current.data).toEqual({
        id: "01900000-0011-7310-8000-000000000000",
        clientName: "Claude",
      }),
    );
  });

  it("keys every query by the tenant and the principal", async () => {
    const { wrapper, queryClient } = setup();
    const { result } = renderHook(
      () => ({
        user: useUser("01900000-0000-7310-8000-000000000000"),
        application: useApplication("01900000-0011-7310-8000-000000000000"),
      }),
      {
        wrapper,
      },
    );

    await waitFor(() =>
      expect(result.current.user.isSuccess && result.current.application.isSuccess).toBe(true),
    );

    expect(
      queryClient.getQueryData(
        platformQueryKey(
          {
            tenantId: "01900000-0001-7413-8100-000000000000",
            principalId: "01900000-0000-7310-8000-000000000000",
          },
          "users",
          "get",
          "01900000-0000-7310-8000-000000000000",
        ),
      ),
    ).toEqual({
      id: "01900000-0000-7310-8000-000000000000",
      displayName: "Ada",
    });
    expect(
      queryClient
        .getQueryCache()
        .getAll()
        .every(
          (query) =>
            query.queryKey.slice(0, 3).join() ===
            "fundus-platform,01900000-0001-7413-8100-000000000000,01900000-0000-7310-8000-000000000000",
        ),
    ).toBe(true);
  });

  it("reads team members and role assignees", async () => {
    const { wrapper } = setup();
    const { result } = renderHook(
      () => ({
        members: useTeamMembers("01900000-0003-7310-8000-000000000000"),
        assignees: useRoleAssignees("01900000-0002-7310-8000-000000000000"),
      }),
      { wrapper },
    );

    await waitFor(() =>
      expect(result.current.members.isSuccess && result.current.assignees.isSuccess).toBe(true),
    );

    expect(result.current.members.data?.pages[0]?.items).toEqual([
      { type: "users", id: "01900000-0000-7310-8000-000000000000" },
    ]);
    expect(result.current.assignees.data?.pages[0]?.items).toEqual([
      { type: "users", id: "01900000-0000-7310-8000-000000000000", shouldIncludeSubteams: false },
    ]);
  });

  it("reads the credentials, roles and permissions of a service account", async () => {
    const { wrapper, requests } = setup();
    const { result } = renderHook(
      () => ({
        credentials: useServiceAccountCredentials("01900000-0004-7310-8000-000000000000"),
        roles: useServiceAccountRoles("01900000-0004-7310-8000-000000000000"),
        permissions: useServiceAccountPermissions("01900000-0004-7310-8000-000000000000"),
        waiting: useServiceAccountCredentials(undefined),
      }),
      { wrapper },
    );

    await waitFor(() =>
      expect(
        result.current.credentials.isSuccess &&
          result.current.roles.isSuccess &&
          result.current.permissions.isSuccess,
      ).toBe(true),
    );

    expect(result.current.credentials.data?.pages[0]?.items).toEqual([
      { id: "01900000-001d-7310-8000-000000000000", name: "deploy" },
    ]);
    expect(result.current.roles.data).toEqual([{ id: "01900000-0002-7310-8000-000000000000" }]);
    expect(result.current.permissions.data).toEqual([{ id: "mcp-gateway.use" }]);
    expect(result.current.waiting.fetchStatus).toBe("idle");
    expect(requests).toHaveLength(3);
  });

  it("reads the lists and single resources of the organisation", async () => {
    const { wrapper } = setup();
    const { result } = renderHook(
      () => ({
        applications: useApplications(),
        permissions: usePermissions(),
        roles: useRoles(),
        serviceAccounts: useServiceAccounts(),
        teams: useTeams(),
        customerServices: useCustomerServices(),
        customerService: useCustomerService("01900000-0005-7310-8000-000000000000"),
        certificateAuthority: useCertificateAuthority(),
        modules: useModules(),
        customerModules: useCustomerModules(),
        customerModule: useCustomerModule("01900000-0007-7310-8000-000000000000"),
        localModules: useLocalModules(),
        permission: usePermission("mcp-gateway.use"),
        role: useRole("01900000-0002-7310-8000-000000000000"),
        serviceAccount: useServiceAccount("01900000-0004-7310-8000-000000000000"),
        team: useTeam("01900000-0003-7310-8000-000000000000"),
        assignees: usePermissionAssignees("mcp-gateway.use"),
        waiting: usePermissionAssignees(undefined),
      }),
      { wrapper },
    );

    await waitFor(() =>
      expect(
        Object.entries(result.current)
          .filter(([name]) => name !== "waiting")
          .every(([, query]) => query.isSuccess),
      ).toBe(true),
    );

    const lists = [
      result.current.applications,
      result.current.permissions,
      result.current.roles,
      result.current.serviceAccounts,
      result.current.teams,
      result.current.customerServices,
      result.current.modules,
      result.current.customerModules,
    ];
    expect(lists.map((list) => list.data?.pages[0]?.items.map((item) => item.id))).toEqual(
      Object.values(RESOURCES).map((resource) => [resource.id]),
    );
    expect(
      [
        result.current.permission,
        result.current.role,
        result.current.serviceAccount,
        result.current.team,
      ].map((item) => item.data),
    ).toEqual([
      { id: "mcp-gateway.use", name: "permissions" },
      { id: "01900000-0002-7310-8000-000000000000", name: "roles" },
      { id: "01900000-0004-7310-8000-000000000000", name: "service-accounts" },
      { id: "01900000-0003-7310-8000-000000000000", name: "teams" },
    ]);
    expect(result.current.customerModule.data).toMatchObject({
      id: "01900000-0007-7310-8000-000000000000",
      name: "customer-modules",
    });
    expect(result.current.localModules.data?.pages[0]?.items.map((item) => item.id)).toEqual([
      LOCAL_MODULE.id,
    ]);
    expect(result.current.customerService.data).toMatchObject({
      id: "01900000-0005-7310-8000-000000000000",
      name: "customer-services",
    });
    expect(result.current.certificateAuthority.data).toEqual({
      id: "01900000-0001-7413-8100-000000000000",
      certificate: "-----BEGIN CERTIFICATE-----",
    });
    expect(result.current.assignees.data?.pages[0]?.items).toMatchObject([
      { type: "teams", id: "01900000-0003-7310-8000-000000000000" },
    ]);
    expect(result.current.waiting.fetchStatus).toBe("idle");
  });

  it("surfaces platform errors as FundusError", async () => {
    const { wrapper } = setup();
    const { result } = renderHook(() => useUser("01900000-0000-7343-8034-000000000000"), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.error).toMatchObject({ code: "not_found", status: 404 });
  });

  it("never shows another principal's cached answers, not even as placeholder", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, placeholderData: keepPreviousData } },
    });
    const admin = setup("01900000-0000-7310-8000-000000000000", queryClient);
    const { result: adminResult } = renderHook(() => useApplication("01900000-0011-7310-8000-000000000000"), {
      wrapper: admin.wrapper,
    });
    await waitFor(() => expect(adminResult.current.isSuccess).toBe(true));
    let principalId = "01900000-0000-7310-8000-000000000000";
    const switching = (props: { children: ReactNode }): ReactNode =>
      setup(principalId, queryClient).wrapper(props);
    const { result, rerender } = renderHook(() => useApplication("01900000-0011-7310-8000-000000000000"), {
      wrapper: switching,
    });
    await waitFor(() => expect(result.current.data?.clientName).toBe("Claude"));

    principalId = "01900000-0000-7320-8000-000000000000";
    rerender();

    expect(result.current.data).toBeUndefined();
  });

  it("aborts the request of a cancelled query", async () => {
    // A user no other test reads, so that only this test's request reaches the handler.
    const USER_ID = "01900000-0000-7330-8000-000000000000";
    const signals: AbortSignal[] = [];
    let release = (): void => {};
    const released = new Promise<void>((resolve) => (release = resolve));
    server.use(
      http.get(`${PLATFORM_URL}/api/platform/v1/organization/users/${USER_ID}`, async () => {
        await released;
        return HttpResponse.error();
      }),
    );
    const client = createPlatformClient({
      platformUrl: PLATFORM_URL,
      transport: moduleFetch((request) => {
        signals.push(request.signal);
        return fetch(request);
      }),
    });
    const queryClient = new QueryClient();
    renderHook(() => useUser(USER_ID), {
      wrapper: ({ children }) =>
        createElement(
          QueryClientProvider,
          { client: queryClient },
          createElement(
            PlatformClientProvider,
            {
              client,
              tenantId: "01900000-0001-7413-8100-000000000000",
              principalId: "01900000-0000-7310-8000-000000000000",
            },
            children,
          ),
        ),
    });
    await waitFor(() => expect(signals).toHaveLength(1));

    await queryClient.cancelQueries();

    expect(signals[0]?.aborted).toBe(true);
    release();
  });

  it("reads webhook subscriptions with their etag and the delivery log of one", async () => {
    const { wrapper, requests } = setup();
    const { result } = renderHook(
      () => ({
        list: useWebhookSubscriptions(),
        one: useWebhookSubscription("01900000-000f-7310-8000-000000000000"),
        deliveries: useWebhookDeliveries({
          filter: { subscription: ["01900000-000f-7310-8000-000000000000"] },
        }),
      }),
      { wrapper },
    );

    await waitFor(() => expect(result.current.deliveries.isSuccess).toBe(true));
    await waitFor(() => expect(result.current.one.isSuccess).toBe(true));

    expect(result.current.list.data?.pages[0]?.items).toEqual([
      { id: "01900000-000f-7310-8000-000000000000", status: "active" },
    ]);
    expect(result.current.one.data).toEqual({
      id: "01900000-000f-7310-8000-000000000000",
      status: "active",
      etag: '"e1"',
    });
    expect(result.current.deliveries.data?.pages[0]?.items).toEqual([
      {
        id: "01900000-000e-7310-8000-000000000000",
        status: "succeeded",
        subscriptionId: "01900000-000f-7310-8000-000000000000",
        redeliveryOf: null,
      },
    ]);
    expect(requests.map((url) => url.searchParams.get("filter[subscription]"))).toContain(
      "01900000-000f-7310-8000-000000000000",
    );
  });

  it("reads identity providers and one with its etag", async () => {
    const { wrapper } = setup();
    const { result } = renderHook(
      () => ({
        list: useIdentityProviders(),
        one: useIdentityProvider("01900000-000f-7330-8000-000000000000"),
      }),
      { wrapper },
    );

    await waitFor(() => expect(result.current.list.isSuccess).toBe(true));
    await waitFor(() => expect(result.current.one.isSuccess).toBe(true));

    expect(result.current.list.data?.pages[0]?.items).toEqual([
      { id: "01900000-000f-7330-8000-000000000000", name: "Kestrel ID" },
    ]);
    expect(result.current.one.data).toEqual({
      id: "01900000-000f-7330-8000-000000000000",
      name: "Kestrel ID",
      etag: '"e1"',
    });
  });

  it("refuses a platform URL of another origin than the page", async () => {
    const client = createPlatformClient({
      platformUrl: "https://elsewhere.example.test",
      transport: moduleFetch(async () => new Response()),
    });
    await expect(client.users.get("01900000-0000-7310-8000-000000000000")).resolves.toMatchObject({
      isOk: false,
      error: { code: "forbidden", detail: expect.stringContaining("reaches only its own origin") },
    });
  });

  it("needs a PlatformClientProvider", () => {
    expect(() => renderHook(() => usePlatformClient())).toThrow("PlatformClientProvider");
  });
});
