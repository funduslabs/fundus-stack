// @vitest-environment jsdom
import { keepPreviousData, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { createPlatformClient, moduleFetch } from "../index.ts";
import {
  PlatformClientProvider,
  platformQueryKey,
  useApplication,
  useLicenses,
  usePlatformClient,
  useRoleAssignees,
  useServiceAccountPermissions,
  useServiceAccountRoles,
  useServiceAccountTokens,
  useTeamMembers,
  useUser,
  useUsers,
  useWebhookDeliveries,
  useWebhookSubscription,
  useWebhookSubscriptions,
} from "./index.ts";

/** The platform the module runs on: the page's own origin. */
const PLATFORM_URL = location.origin;

/** The JSON:API answer of the in-memory platform to one request. */
function answerTo(url: URL): unknown {
  if (url.pathname === "/api/platform/v1/webhook/subscriptions")
    return { data: [{ type: "webhook-subscriptions", id: "whs_1", attributes: { status: "active" } }] };
  if (url.pathname === "/api/platform/v1/webhook/subscriptions/whs_1")
    return { data: { type: "webhook-subscriptions", id: "whs_1", attributes: { status: "active" } } };
  if (url.pathname === "/api/platform/v1/webhook/deliveries") {
    return {
      data: [
        {
          type: "webhook-deliveries",
          id: "whd_1",
          attributes: { status: "succeeded" },
          relationships: {
            subscription: { data: { type: "webhook-subscriptions", id: "whs_1" } },
            redeliveryOf: { data: null },
          },
        },
      ],
    };
  }
  const path = url.pathname.replace("/api/platform/v1/organization", "");
  if (path === "/users") {
    return url.searchParams.get("page[after]") === "c2"
      ? { data: [{ type: "users", id: "usr_2", attributes: {} }], links: { next: null } }
      : {
          data: [{ type: "users", id: "usr_1", attributes: { displayName: "Ada" } }],
          links: { next: "/api/platform/v1/organization/users?page%5Bafter%5D=c2" },
        };
  }
  if (path === "/users/usr_1")
    return { data: { type: "users", id: "usr_1", attributes: { displayName: "Ada" } } };
  if (path === "/applications/app_1") {
    return { data: { type: "applications", id: "app_1", attributes: { clientName: "Claude" } } };
  }
  if (path === "/licenses") {
    return { data: [{ type: "licenses", id: "lic_1", attributes: { status: "active", plan: "team" } }] };
  }
  if (path === "/teams/tea_1/relationships/members") return { data: [{ type: "users", id: "usr_1" }] };
  if (path === "/roles/rol_1/relationships/assignees") return { data: [{ type: "users", id: "usr_1" }] };
  if (path === "/service-accounts/sac_1/tokens") {
    return { data: [{ type: "api-tokens", id: "tok_1", attributes: { name: "deploy" } }] };
  }
  if (path === "/service-accounts/sac_1/relationships/roles")
    return { data: [{ type: "roles", id: "rol_1" }] };
  if (path === "/service-accounts/sac_1/relationships/permissions") {
    return { data: [{ type: "permissions", id: "mcp_gateway.use" }] };
  }
  return undefined;
}

/** Renders the hooks under a fresh query client and a client whose `fetch` is the in-memory platform. */
function setup(
  principalId = "usr_1",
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
      createElement(PlatformClientProvider, { client, tenantId: "ten_A1", principalId }, children),
    );
  return { wrapper, requests, queryClient };
}

describe("@funduslabs/platform-sdk/react", () => {
  it("reads a list page by page", async () => {
    const { wrapper } = setup();
    const { result } = renderHook(() => useUsers({ filter: { status: ["active"] } }), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.hasNextPage).toBe(true);
    await act(() => result.current.fetchNextPage());

    await waitFor(() => expect(result.current.data?.pages).toHaveLength(2));
    expect(result.current.data?.pages.flatMap((page) => page.items)).toEqual([
      { id: "usr_1", displayName: "Ada" },
      { id: "usr_2" },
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
    rerender({ id: "app_1" });

    await waitFor(() => expect(result.current.data).toEqual({ id: "app_1", clientName: "Claude" }));
  });

  it("keys every query by the tenant and the principal", async () => {
    const { wrapper, queryClient } = setup();
    const { result } = renderHook(
      () => ({ user: useUser("usr_1"), licenses: useLicenses({ filter: { product: ["mcp-gateway"] } }) }),
      { wrapper },
    );

    await waitFor(() =>
      expect(result.current.user.isSuccess && result.current.licenses.isSuccess).toBe(true),
    );

    expect(
      queryClient.getQueryData(
        platformQueryKey({ tenantId: "ten_A1", principalId: "usr_1" }, "users", "get", "usr_1"),
      ),
    ).toEqual({
      id: "usr_1",
      displayName: "Ada",
    });
    expect(
      queryClient
        .getQueryCache()
        .getAll()
        .every((query) => query.queryKey.slice(0, 3).join() === "fundus-platform,ten_A1,usr_1"),
    ).toBe(true);
  });

  it("reads team members and role assignees", async () => {
    const { wrapper } = setup();
    const { result } = renderHook(
      () => ({ members: useTeamMembers("tea_1"), assignees: useRoleAssignees("rol_1") }),
      { wrapper },
    );

    await waitFor(() =>
      expect(result.current.members.isSuccess && result.current.assignees.isSuccess).toBe(true),
    );

    expect(result.current.members.data?.pages[0]?.items).toEqual([{ type: "users", id: "usr_1" }]);
    expect(result.current.assignees.data?.pages[0]?.items).toEqual([
      { type: "users", id: "usr_1", includeSubteams: false },
    ]);
  });

  it("reads the tokens, roles and permissions of a service account", async () => {
    const { wrapper, requests } = setup();
    const { result } = renderHook(
      () => ({
        tokens: useServiceAccountTokens("sac_1"),
        roles: useServiceAccountRoles("sac_1"),
        permissions: useServiceAccountPermissions("sac_1"),
        waiting: useServiceAccountTokens(undefined),
      }),
      { wrapper },
    );

    await waitFor(() =>
      expect(
        result.current.tokens.isSuccess &&
          result.current.roles.isSuccess &&
          result.current.permissions.isSuccess,
      ).toBe(true),
    );

    expect(result.current.tokens.data?.pages[0]?.items).toEqual([{ id: "tok_1", name: "deploy" }]);
    expect(result.current.roles.data).toEqual([{ id: "rol_1" }]);
    expect(result.current.permissions.data).toEqual([{ id: "mcp_gateway.use" }]);
    expect(result.current.waiting.fetchStatus).toBe("idle");
    expect(requests).toHaveLength(3);
  });

  it("surfaces platform errors as FundusError", async () => {
    const { wrapper } = setup();
    const { result } = renderHook(() => useUser("usr_404"), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.error).toMatchObject({ code: "not_found", status: 404 });
  });

  it("never shows another principal's cached answers, not even as placeholder", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, placeholderData: keepPreviousData } },
    });
    const admin = setup("usr_1", queryClient);
    const { result: adminResult } = renderHook(() => useApplication("app_1"), { wrapper: admin.wrapper });
    await waitFor(() => expect(adminResult.current.isSuccess).toBe(true));
    let principalId = "usr_1";
    const switching = (props: { children: ReactNode }): ReactNode =>
      setup(principalId, queryClient).wrapper(props);
    const { result, rerender } = renderHook(() => useApplication("app_1"), { wrapper: switching });
    await waitFor(() => expect(result.current.data?.clientName).toBe("Claude"));

    principalId = "usr_2";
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
    renderHook(() => useUser("usr_1"), {
      wrapper: ({ children }) =>
        createElement(
          QueryClientProvider,
          { client: queryClient },
          createElement(
            PlatformClientProvider,
            { client, tenantId: "ten_A1", principalId: "usr_1" },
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
        one: useWebhookSubscription("whs_1"),
        deliveries: useWebhookDeliveries({ filter: { subscription: ["whs_1"] } }),
      }),
      { wrapper },
    );

    await waitFor(() => expect(result.current.deliveries.isSuccess).toBe(true));
    await waitFor(() => expect(result.current.one.isSuccess).toBe(true));

    expect(result.current.list.data?.pages[0]?.items).toEqual([{ id: "whs_1", status: "active" }]);
    expect(result.current.one.data).toEqual({ id: "whs_1", status: "active", etag: '"e1"' });
    expect(result.current.deliveries.data?.pages[0]?.items).toEqual([
      { id: "whd_1", status: "succeeded", subscriptionId: "whs_1", redeliveryOf: null },
    ]);
    expect(requests.map((url) => url.searchParams.get("filter[subscription]"))).toContain("whs_1");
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
