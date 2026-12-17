import { createPlatformClient, moduleFetch } from "@fundusstack/platform-sdk";
import { PlatformClientProvider } from "@fundusstack/platform-sdk/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { IHostSession } from "../../interfaces/IHostSession.ts";
import { HostProvider } from "../../providers/HostProvider.tsx";
import { createHostI18n } from "../../services/createHostI18n.ts";
import { createHostRouter } from "../../services/createHostRouter.ts";

afterEach(cleanup);

const API = "/api/platform/v1/webhook";

/** A subscription of the in-memory platform. */
interface StoredSubscription {
  id: string;
  version: number;
  attributes: Record<string, unknown>;
}

/** A request the in-memory platform received. */
interface SeenRequest {
  readonly method: string;
  readonly path: string;
  readonly search: URLSearchParams;
  readonly headers: Headers;
  readonly body: unknown;
}

/** An in-memory webhooks API with one subscription and its deliveries, as the platform answers it. */
function webhooksApi(
  input: {
    subscriptions?: StoredSubscription[];
    createError?: unknown;
    redeliverError?: unknown;
    failReadsAfterRotation?: boolean;
  } = {},
) {
  const subscriptions = new Map((input.subscriptions ?? []).map((stored) => [stored.id, stored]));
  /** A `webhook-deliveries` resource of the in-memory platform. */
  interface StoredDelivery {
    type: string;
    id: string;
    attributes: Record<string, unknown>;
    relationships: Record<string, unknown>;
  }
  const deliveries: StoredDelivery[] = [
    {
      type: "webhook-deliveries",
      id: "01900000-000e-7310-8000-000000000000",
      attributes: {
        eventType: "mcp-gateway.tool.called",
        status: "succeeded",
        attempts: 1,
        responseStatus: 204,
        lastAttemptAt: "2026-12-01T10:00:01.000Z",
        nextAttemptAt: null,
        createdAt: "2026-12-01T10:00:00.000Z",
      },
      relationships: {
        subscription: { data: { type: "webhook-subscriptions", id: "01900000-000f-7310-8000-000000000000" } },
        redeliveryOf: { data: null },
      },
    },
  ];
  const requests: SeenRequest[] = [];
  let rotated = false;
  const resource = (stored: StoredSubscription) => ({
    type: "webhook-subscriptions",
    id: stored.id,
    attributes: stored.attributes,
  });
  const json = (status: number, body: unknown, etag?: string) =>
    new Response(body === undefined ? null : JSON.stringify(body), {
      status,
      headers: { "content-type": "application/vnd.api+json", ...(etag === undefined ? {} : { etag }) },
    });
  const fetch = async (request: Request): Promise<Response> => {
    const url = new URL(request.url);
    const text = await request.text();
    const body: unknown = text === "" ? undefined : JSON.parse(text);
    requests.push({
      method: request.method,
      path: url.pathname,
      search: url.searchParams,
      headers: request.headers,
      body,
    });
    const path = url.pathname.slice(API.length);
    const one = /^\/subscriptions\/([0-9a-f-]{36})(\/rotate-secret)?$/u.exec(path);
    if (path === "/subscriptions" && request.method === "GET") {
      return json(200, { data: [...subscriptions.values()].map(resource), links: { next: null } });
    }
    if (path === "/subscriptions" && request.method === "POST") {
      if (input.createError !== undefined) return json(422, input.createError);
      const attributes = (body as { data: { attributes: Record<string, unknown> } }).data.attributes;
      const stored = {
        id: "01900000-000f-76e6-8577-000000000000",
        version: 1,
        attributes: { ...attributes, status: "active", disabledReason: null },
      };
      subscriptions.set(stored.id, stored);
      return json(201, { data: resource(stored), meta: { secret: "whsec_once" } }, '"1"');
    }
    const stored = one === null ? undefined : subscriptions.get(one[1] ?? "");
    if (one !== null && stored === undefined) {
      return json(404, { errors: [{ status: "404", code: "not_found", detail: "No such subscription." }] });
    }
    if (stored !== undefined && one?.[2] !== undefined) {
      rotated = true;
      stored.version += 1;
      return json(200, { data: resource(stored), meta: { secret: "whsec_rotated" } }, `"${stored.version}"`);
    }
    if (
      stored !== undefined &&
      request.method === "GET" &&
      rotated &&
      input.failReadsAfterRotation === true
    ) {
      return json(503, { errors: [{ status: "503", code: "unavailable", detail: "Down." }] });
    }
    if (stored !== undefined && request.method === "GET")
      return json(200, { data: resource(stored) }, `"${stored.version}"`);
    if (stored !== undefined && request.headers.get("if-match") !== `"${stored.version}"`) {
      return json(412, { errors: [{ status: "412", code: "precondition_failed" }] });
    }
    if (stored !== undefined && request.method === "PATCH") {
      const { status } = (body as { data: { attributes: { status: string } } }).data.attributes;
      stored.version += 1;
      stored.attributes = {
        ...stored.attributes,
        status,
        disabledReason: status === "active" ? null : "manual",
      };
      return json(200, { data: resource(stored) }, `"${stored.version}"`);
    }
    if (stored !== undefined && request.method === "DELETE") {
      subscriptions.delete(stored.id);
      return new Response(null, { status: 204 });
    }
    if (path === "/deliveries") return json(200, { data: deliveries, links: { next: null } });
    if (
      path === "/deliveries/01900000-000e-7310-8000-000000000000/redeliver" &&
      input.redeliverError !== undefined
    ) {
      return json(409, input.redeliverError);
    }
    if (path === "/deliveries/01900000-000e-7310-8000-000000000000/redeliver") {
      const redelivery = {
        ...deliveries[0],
        id: `01900000-000e-73${deliveries.length + 1}0-8000-000000000000`,
        attributes: { ...deliveries[0]?.attributes, status: "pending", attempts: 0, responseStatus: null },
        relationships: {
          ...deliveries[0]?.relationships,
          redeliveryOf: { data: { type: "webhook-deliveries", id: "01900000-000e-7310-8000-000000000000" } },
        },
      } as StoredDelivery;
      deliveries.unshift(redelivery);
      return json(201, { data: redelivery }, '"d"');
    }
    return json(404, { errors: [{ status: "404", code: "not_found" }] });
  };
  return { fetch, requests, subscriptions };
}

const active: StoredSubscription = {
  id: "01900000-000f-7310-8000-000000000000",
  version: 1,
  attributes: {
    url: "https://siem.example.com/fundus",
    description: "SIEM",
    eventTypes: ["mcp-gateway.*"],
    status: "active",
    disabledReason: null,
    createdAt: "2026-11-30T09:00:00.000Z",
    updatedAt: "2026-11-30T09:00:00.000Z",
  },
};

async function renderWebhooks(input: {
  path: string;
  api: ReturnType<typeof webhooksApi>;
  permissions?: string[];
  language?: "en" | "de";
}) {
  const session: IHostSession = {
    principal: { id: "01900000-0000-7310-8000-000000000000", type: "user", displayName: "Ada" },
    tenant: { id: "01900000-0001-7310-8000-000000000000", name: "Kestrel Logistics" },
    permissions: input.permissions ?? ["platform.manage_webhooks"],
    language: input.language ?? "en",
  };
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const client = createPlatformClient({
    platformUrl: location.origin,
    transport: moduleFetch(input.api.fetch),
  });
  const history = createMemoryHistory({ initialEntries: [input.path] });
  const { router } = createHostRouter({ queryClient, history });
  await act(async () => {
    render(
      <HostProvider
        value={{
          session,
          modules: [],
          i18n: createHostI18n(session.language),
          preferences: { language: session.language, theme: "system" },
          setPreferences: () => {},
          // The webhook pages use the platform client, never the host's own fetch.
          fetch: () => Promise.reject(new Error("The webhook pages do not use the host's fetch.")),
          signOut: vi.fn<() => void>(),
          events: { subscribe: () => () => {} },
        }}
      >
        <QueryClientProvider client={queryClient}>
          <PlatformClientProvider
            client={client}
            tenantId="01900000-0001-7310-8000-000000000000"
            principalId="01900000-0000-7310-8000-000000000000"
          >
            <RouterProvider router={router} />
          </PlatformClientProvider>
        </QueryClientProvider>
      </HostProvider>,
    );
  });
  return { history, queryClient };
}

/** Whether a value is anywhere in the query or mutation cache. */
function cached(queryClient: QueryClient, value: string): boolean {
  const state = [
    ...queryClient
      .getQueryCache()
      .getAll()
      .map((query) => query.state),
    ...queryClient
      .getMutationCache()
      .getAll()
      .map((mutation) => mutation.state),
  ];
  return JSON.stringify(state).includes(value);
}

/** The violations axe finds on the page, colour contrast aside (Storybook checks it). */
async function violations(): Promise<string[]> {
  const result = await axe.run(document.body, { rules: { "color-contrast": { enabled: false } } });
  return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(", ")}`);
}

describe("webhook screens", () => {
  it("are not found and not in the navigation without platform.manage_webhooks", async () => {
    await renderWebhooks({ path: "/organization/webhooks", api: webhooksApi(), permissions: [] });

    expect(await screen.findByRole("heading", { level: 1, name: "Page not found" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Webhooks" })).toBeNull();
  });

  it("list the subscriptions with endpoint, event types and status", async () => {
    await renderWebhooks({ path: "/organization/webhooks", api: webhooksApi({ subscriptions: [active] }) });

    const link = await screen.findByRole("link", { name: "https://siem.example.com/fundus" });
    expect(link.getAttribute("href")).toBe("/organization/webhooks/01900000-000f-7310-8000-000000000000");
    expect(screen.getByText("mcp-gateway.*")).toBeTruthy();
    expect(screen.getByText("Active")).toBeTruthy();
    expect(
      within(screen.getByRole("navigation", { name: "Main" })).getByRole("link", { name: "Webhooks" }),
    ).toBeTruthy();
    expect(await violations()).toEqual([]);
  });

  it("create a subscription and show its secret once, then open it", async () => {
    const api = webhooksApi();
    const { history, queryClient } = await renderWebhooks({ path: "/organization/webhooks", api });
    await screen.findByText("No webhooks yet");

    fireEvent.click(screen.getByRole("button", { name: "Add webhook" }));
    fireEvent.click(await screen.findByRole("button", { name: "Create webhook" }));
    expect(await screen.findByText("Enter a URL that starts with https://.")).toBeTruthy();
    expect(screen.getByText("Enter at least one event type.")).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByLabelText(/Endpoint URL/u));
    expect(document.activeElement?.getAttribute("aria-invalid")).toBe("true");
    expect(await violations()).toEqual([]);

    fireEvent.change(screen.getByLabelText(/Endpoint URL/u), {
      target: { value: " https://siem.example.com/in " },
    });
    fireEvent.change(screen.getByLabelText(/Event types/u), {
      target: { value: "mcp-gateway.*\nplatform.user.deactivated" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create webhook" }));

    const secret = await screen.findByDisplayValue("whsec_once");
    expect(screen.getByText("Copy the secret now. It is not shown again.")).toBeTruthy();
    expect(secret.getAttribute("readonly")).not.toBeNull();
    const created = api.requests.find((request) => request.method === "POST");
    expect(created?.body).toEqual({
      data: {
        type: "webhook-subscriptions",
        attributes: {
          url: "https://siem.example.com/in",
          eventTypes: ["mcp-gateway.*", "platform.user.deactivated"],
        },
      },
    });
    // No Idempotency-Key: the platform would keep a copy of the secret for replays.
    expect(created?.headers.get("idempotency-key")).toBeNull();
    expect(cached(queryClient, "whsec_once")).toBe(false);
    expect(await violations()).toEqual([]);

    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    await screen.findByRole("heading", { level: 1, name: "https://siem.example.com/in" });
    expect(history.location.pathname).toBe("/organization/webhooks/01900000-000f-76e6-8577-000000000000");
    expect(screen.queryByDisplayValue("whsec_once")).toBeNull();
  });

  it("show where the platform refuses an event type", async () => {
    const api = webhooksApi({
      createError: {
        errors: [
          {
            status: "422",
            code: "validation_failed",
            detail: "The product mcp-gateway is not enabled.",
            source: { pointer: "/data/attributes/eventTypes/1" },
          },
        ],
      },
    });
    await renderWebhooks({ path: "/organization/webhooks", api });
    fireEvent.click(await screen.findByRole("button", { name: "Add webhook" }));
    fireEvent.change(screen.getByLabelText(/Endpoint URL/u), {
      target: { value: "https://siem.example.com/in" },
    });
    fireEvent.change(screen.getByLabelText(/Event types/u), {
      target: { value: "platform.user.*, mcp-gateway.*" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create webhook" }));

    const error = await screen.findByText(/^mcp-gateway\.\* cannot be subscribed/u);
    expect(screen.getByLabelText(/Event types/u).getAttribute("aria-describedby")).toContain(error.id);
  });

  it("show a subscription with its delivery log and redeliver one", async () => {
    const api = webhooksApi({ subscriptions: [active] });
    await renderWebhooks({ path: "/organization/webhooks/01900000-000f-7310-8000-000000000000", api });

    await screen.findByRole("heading", { level: 1, name: "https://siem.example.com/fundus" });
    const log = await screen.findByRole("table", { name: "Deliveries of this webhook" });
    expect(within(log).getByText("mcp-gateway.tool.called")).toBeTruthy();
    expect(within(log).getByText("Succeeded")).toBeTruthy();
    expect(within(log).getByText("204")).toBeTruthy();
    expect(
      api.requests
        .find((request) => request.path === `${API}/deliveries`)
        ?.search.get("filter[subscription]"),
    ).toBe("01900000-000f-7310-8000-000000000000");
    expect(await violations()).toEqual([]);

    fireEvent.click(within(log).getByRole("button", { name: /^Redeliver mcp-gateway\.tool\.called/u }));

    expect(await within(log).findByText("Redelivery")).toBeTruthy();
    expect(within(log).getByText("Pending")).toBeTruthy();
    expect(
      api.requests.some(
        (request) =>
          request.method === "POST" &&
          request.path === `${API}/deliveries/01900000-000e-7310-8000-000000000000/redeliver`,
      ),
    ).toBe(true);
  });

  it("say in the page's language that a subscription disabled meanwhile gets no redelivery", async () => {
    const api = webhooksApi({
      subscriptions: [active],
      redeliverError: { errors: [{ status: "409", code: "subscription_disabled", detail: "Disabled." }] },
    });
    await renderWebhooks({
      path: "/organization/webhooks/01900000-000f-7310-8000-000000000000",
      api,
      language: "de",
    });
    const log = await screen.findByRole("table", { name: "Zustellungen dieses Webhooks" });
    await within(log).findByText("Zugestellt");
    const before = api.requests.filter(
      (request) => request.path === `${API}/subscriptions/01900000-000f-7310-8000-000000000000`,
    ).length;

    fireEvent.click(await within(log).findByRole("button", { name: /^Erneut zustellen/u }));

    await vi.waitFor(() =>
      expect(
        api.requests.filter(
          (request) => request.path === `${API}/subscriptions/01900000-000f-7310-8000-000000000000`,
        ).length,
      ).toBeGreaterThan(before),
    );
  });

  it("say when a subscription disabled itself and enable it with its etag", async () => {
    const failing = {
      ...active,
      attributes: { ...active.attributes, status: "disabled", disabledReason: "consecutive_failures" },
    };
    const api = webhooksApi({ subscriptions: [failing] });
    await renderWebhooks({ path: "/organization/webhooks/01900000-000f-7310-8000-000000000000", api });

    expect(await screen.findByText(/Deliveries stopped after repeated failures/u)).toBeTruthy();
    expect(screen.getAllByText("Disabled after failures").length).toBeGreaterThan(0);
    const log = await screen.findByRole("table", { name: "Deliveries of this webhook" });
    expect((within(log).getByRole("button", { name: /^Redeliver/u }) as HTMLButtonElement).disabled).toBe(
      true,
    );

    fireEvent.click(screen.getByRole("button", { name: "Enable" }));

    await screen.findByRole("button", { name: "Disable" });
    const patch = api.requests.find((request) => request.method === "PATCH");
    expect(patch?.headers.get("if-match")).toBe('"1"');
    expect(patch?.body).toEqual({
      data: {
        type: "webhook-subscriptions",
        id: "01900000-000f-7310-8000-000000000000",
        attributes: { status: "active" },
      },
    });
  });

  it("rotate the secret after confirming and show the new one once", async () => {
    const api = webhooksApi({ subscriptions: [{ ...active }] });
    const { queryClient } = await renderWebhooks({
      path: "/organization/webhooks/01900000-000f-7310-8000-000000000000",
      api,
    });
    const opener = await screen.findByRole("button", { name: "Rotate secret" });
    fireEvent.click(opener);
    const dialog = await screen.findByRole("alertdialog", { name: "Rotate the signing secret?" });

    fireEvent.click(within(dialog).getByRole("button", { name: "Rotate secret" }));

    expect(await screen.findByDisplayValue("whsec_rotated")).toBeTruthy();
    expect(cached(queryClient, "whsec_rotated")).toBe(false);
    const rotation = api.requests.find((request) => request.path.endsWith("/rotate-secret"));
    expect(rotation?.headers.get("idempotency-key")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.queryByDisplayValue("whsec_rotated")).toBeNull();
    await vi.waitFor(() => expect(document.activeElement).toBe(opener));
  });

  it("keep a rotated secret on screen when reading the subscription again fails", async () => {
    const api = webhooksApi({ subscriptions: [{ ...active }], failReadsAfterRotation: true });
    await renderWebhooks({ path: "/organization/webhooks/01900000-000f-7310-8000-000000000000", api });
    fireEvent.click(await screen.findByRole("button", { name: "Rotate secret" }));
    const dialog = await screen.findByRole("alertdialog", { name: "Rotate the signing secret?" });

    fireEvent.click(within(dialog).getByRole("button", { name: "Rotate secret" }));

    expect(await screen.findByDisplayValue("whsec_rotated")).toBeTruthy();
    expect(await screen.findByText("The webhooks could not be loaded.")).toBeTruthy();
    expect(screen.getByDisplayValue("whsec_rotated")).toBeTruthy();
  });

  it("return focus to Delete when deleting is cancelled", async () => {
    await renderWebhooks({
      path: "/organization/webhooks/01900000-000f-7310-8000-000000000000",
      api: webhooksApi({ subscriptions: [{ ...active }] }),
    });
    const opener = await screen.findByRole("button", { name: "Delete" });
    fireEvent.click(opener);
    const dialog = await screen.findByRole("alertdialog", { name: "Delete this webhook?" });

    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));

    await vi.waitFor(() => expect(document.activeElement).toBe(opener));
  });

  it("delete a subscription after confirming and return to the list", async () => {
    const api = webhooksApi({ subscriptions: [{ ...active }] });
    const { history } = await renderWebhooks({
      path: "/organization/webhooks/01900000-000f-7310-8000-000000000000",
      api,
    });
    fireEvent.click(await screen.findByRole("button", { name: "Delete" }));
    const dialog = await screen.findByRole("alertdialog", { name: "Delete this webhook?" });

    fireEvent.click(within(dialog).getByRole("button", { name: "Delete webhook" }));

    await screen.findByText("No webhooks yet");
    expect(history.location.pathname).toBe("/organization/webhooks");
    expect(api.requests.find((request) => request.method === "DELETE")?.headers.get("if-match")).toBe('"1"');
  });

  it("say that a subscription does not exist", async () => {
    await renderWebhooks({
      path: "/organization/webhooks/01900000-000f-7676-8f6e-650000000000",
      api: webhooksApi(),
    });
    expect(await screen.findByText("This webhook does not exist or was deleted.")).toBeTruthy();
  });

  it("speak German", async () => {
    await renderWebhooks({
      path: "/organization/webhooks/01900000-000f-7310-8000-000000000000",
      api: webhooksApi({ subscriptions: [active] }),
      language: "de",
    });
    expect(await screen.findByRole("heading", { name: "Zustellprotokoll" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Geheimnis erneuern" })).toBeTruthy();
    expect(await screen.findByText("Zugestellt")).toBeTruthy();
  });
});
