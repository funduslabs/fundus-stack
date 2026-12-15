// @vitest-environment jsdom
import { keepPreviousData, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { createPlatformClient, moduleFetch } from "@fundusstack/platform-sdk";
import {
  PlatformClientProvider,
  platformQueryKey,
  useApplication,
  usePlatformClient,
  useRoleAssignees,
  useServiceAccountPermissions,
  useServiceAccountRoles,
  useServiceAccountCredentials,
  useTeamMembers,
  useUser,
  useUsers,
  useWebhookDeliveries,
  useWebhookSubscription,
  useWebhookSubscriptions,
} from "@fundusstack/platform-sdk/react";

/** The platform the module runs on: the page's own origin. */
const PLATFORM_URL = location.origin;

/** The JSON:API answer of the in-memory platform to one request. */
function answerTo(url: URL): unknown {
  if (url.pathname === "/api/platform/v1/webhook/subscriptions")
    return {
      data: [
        {
          type: "webhook-subscriptions",
          id: "01900000-000f-7310-8000-000000000000",
          attributes: { status: "active" },
        },
      ],
    };
  if (url.pathname === "/api/platform/v1/webhook/subscriptions/01900000-000f-7310-8000-000000000000")
    return {
      data: {
        type: "webhook-subscriptions",
        id: "01900000-000f-7310-8000-000000000000",
        attributes: { status: "active" },
      },
    };
  if (url.pathname === "/api/platform/v1/webhook/deliveries") {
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
  if (path === "/service-accounts/01900000-0004-7310-8000-000000000000/credentials") {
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
  const client = createPlatformClient({
    platformUrl: PLATFORM_URL,
    transport: moduleFetch(async (request) => {
      const url = new URL(request.url);
      requests.push(url);
      const body = answerTo(url);
      return body === undefined
        ? new Response(null, { status: 404 })
        : new Response(JSON.stringify(body), {
            headers: { "content-type": "application/vnd.api+json", etag: '"e1"' },
          });
    }),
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
      { type: "users", id: "01900000-0000-7310-8000-000000000000", includeSubteams: false },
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
    const signals: AbortSignal[] = [];
    const client = createPlatformClient({
      platformUrl: PLATFORM_URL,
      transport: moduleFetch(async (request) => {
        signals.push(request.signal);
        return new Promise<Response>(() => {});
      }),
    });
    const queryClient = new QueryClient();
    renderHook(() => useUser("01900000-0000-7310-8000-000000000000"), {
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

  it("refuses a platform URL of another origin than the page", () => {
    expect(() =>
      createPlatformClient({
        platformUrl: "https://elsewhere.example.test",
        transport: moduleFetch(async () => new Response()),
      }),
    ).toThrow("reaches only its own origin");
  });

  it("needs a PlatformClientProvider", () => {
    expect(() => renderHook(() => usePlatformClient())).toThrow("PlatformClientProvider");
  });
});
