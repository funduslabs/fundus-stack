import { FundusError } from "@fundusstack/core";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { HostProduct, HostSession } from "./bootstrap/interfaces.ts";
import { watchAccess } from "./bootstrap/watchAccess.ts";

const session: HostSession = {
  principal: { id: "01900000-0000-7310-8000-000000000000", type: "user", displayName: "Ada" },
  tenant: { id: "01900000-0001-7310-8000-000000000000", name: "Kestrel Logistics" },
  permissions: ["notes.use"],
  language: "en",
};

const notes: HostProduct = {
  slug: "notes",
  version: "1.0.0",
  name: { en: "Notes", de: "Notizen" },
  status: "available",
  module: { remoteName: "fundus_notes", entry: "/_modules/notes/1.0.0/mf-manifest.json" },
  navigation: [],
  commands: [],
  slotFills: [],
};

/** A platform that answers with the given permissions and products, or fails with an error. */
function platform(state: { permissions: string[]; products: HostProduct[]; error?: FundusError }) {
  return async (input: string | URL | Request) => {
    if (state.error !== undefined) throw state.error;
    const path = input instanceof Request ? input.url : input.toString();
    if (path.startsWith("/api/platform/v1/auth/me")) {
      return Response.json({
        data: {
          id: "01900000-0000-7310-8000-000000000000",
          attributes: { displayName: "Ada", locale: "en" },
          relationships: { effectivePermissions: { data: state.permissions.map((id) => ({ id })) } },
        },
      });
    }
    if (path === "/api/platform/v1/organization") {
      return Response.json({
        data: { id: "01900000-0001-7310-8000-000000000000", attributes: { name: "Kestrel Logistics" } },
      });
    }
    return Response.json({
      data: state.products.map((product) => ({
        id: product.slug,
        attributes: { ...product, name: product.name.en, localizedName: product.name },
      })),
    });
  };
}

/** Lets the check that a `visibilitychange` started finish. */
async function becomeVisible() {
  document.dispatchEvent(new Event("visibilitychange"));
  await vi.waitFor(() => new Promise((resolve) => setTimeout(resolve, 10)));
}

afterEach(() => vi.useRealTimers());

describe("watching access", () => {
  it("starts again when a permission was withdrawn, and only once", async () => {
    const state = { permissions: ["notes.use"], products: [notes] };
    const onChange = vi.fn<() => void>();
    const stop = watchAccess({ fetch: platform(state), session, products: [notes], onChange });
    await becomeVisible();
    expect(onChange).not.toHaveBeenCalled();
    state.permissions = [];
    state.products = [];
    await becomeVisible();
    await becomeVisible();
    expect(onChange).toHaveBeenCalledTimes(1);
    stop();
  });

  it("starts again when the session ended, not when the platform is unreachable", async () => {
    const state: { permissions: string[]; products: HostProduct[]; error?: FundusError } = {
      permissions: ["notes.use"],
      products: [notes],
      error: new FundusError("unavailable", "down", { status: 503 }),
    };
    const onChange = vi.fn<() => void>();
    const stop = watchAccess({ fetch: platform(state), session, products: [notes], onChange });
    await becomeVisible();
    expect(onChange).not.toHaveBeenCalled();
    state.error = new FundusError("unauthenticated", "signed out", { status: 401 });
    await becomeVisible();
    expect(onChange).toHaveBeenCalledTimes(1);
    stop();
  });

  it("checks at once on an access event, and starts again only when this user's access changed", async () => {
    const state = { permissions: ["notes.use"], products: [notes] };
    const onChange = vi.fn<() => void>();
    let onEvent: (() => void) | undefined;
    const stop = watchAccess({
      fetch: platform(state),
      session,
      products: [notes],
      onChange,
      checkOn: (check) => {
        onEvent = check;
      },
    });
    // An event about a change an admin made to someone else.
    onEvent?.();
    await vi.waitFor(() => new Promise((resolve) => setTimeout(resolve, 10)));
    expect(onChange).not.toHaveBeenCalled();
    state.permissions = [];
    onEvent?.();
    await vi.waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    stop();
  });

  it("checks once more when an event arrives during a check", async () => {
    const state = { permissions: ["notes.use"], products: [notes] };
    const releasing: { release?: () => void } = {};
    const released = new Promise<void>((resolve) => {
      releasing.release = resolve;
    });
    let reading = false;
    let first = true;
    const answering = platform(state);
    const fetch = async (input: string | URL | Request) => {
      if (first) {
        first = false;
        reading = true;
        // The first check reads the session before the change and waits.
        const answer = await answering(input);
        await released;
        return answer;
      }
      return answering(input);
    };
    const onChange = vi.fn<() => void>();
    let onEvent: (() => void) | undefined;
    const stop = watchAccess({
      fetch,
      session,
      products: [notes],
      onChange,
      checkOn: (check) => {
        onEvent = check;
      },
    });
    onEvent?.();
    await vi.waitFor(() => expect(reading).toBe(true));
    state.permissions = [];
    onEvent?.();
    releasing.release?.();
    await vi.waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    stop();
  });

  it("checks every minute", async () => {
    vi.useFakeTimers();
    const state = { permissions: [] as string[], products: [] as HostProduct[] };
    const onChange = vi.fn<() => void>();
    const stop = watchAccess({ fetch: platform(state), session, products: [notes], onChange });
    await vi.advanceTimersByTimeAsync(60_000);
    expect(onChange).toHaveBeenCalledTimes(1);
    stop();
  });
});

describe("watching access when the platform misbehaves", () => {
  it("acts on withdrawn permissions even when the products cannot be read", async () => {
    let products = 0;
    const base = platform({ permissions: [], products: [notes] });
    const fetch = async (input: string | URL | Request) => {
      if ((input instanceof Request ? input.url : input.toString()).includes("/organization/products")) {
        products += 1;
        throw new FundusError("unavailable", "down", { status: 503 });
      }
      return base(input);
    };
    const onChange = vi.fn<() => void>();
    const stop = watchAccess({ fetch, session, products: [notes], onChange });
    await becomeVisible();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(products).toBe(0);
    stop();
  });

  it("starts again when the tenant is gone", async () => {
    const onChange = vi.fn<() => void>();
    const stop = watchAccess({
      fetch: platform({
        permissions: [],
        products: [],
        error: new FundusError("not_found", "gone", { status: 404 }),
      }),
      session,
      products: [notes],
      onChange,
    });
    await becomeVisible();
    expect(onChange).toHaveBeenCalledTimes(1);
    stop();
  });

  it("does not let a stalled check block the next one", async () => {
    vi.useFakeTimers();
    let stalled = true;
    const answering = platform({ permissions: [], products: [] });
    const fetch = (input: string | URL | Request) =>
      stalled ? new Promise<Response>(() => {}) : answering(input);
    const onChange = vi.fn<() => void>();
    const stop = watchAccess({ fetch, session, products: [notes], onChange });
    await vi.advanceTimersByTimeAsync(60_000);
    stalled = false;
    await vi.advanceTimersByTimeAsync(60_000);
    expect(onChange).toHaveBeenCalledTimes(1);
    stop();
  });
});
