import { FundusError } from "@fundusstack/core";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { IHostModule } from "./interfaces/IHostModule.ts";
import type { IHostSession } from "./interfaces/IHostSession.ts";
import { watchAccess } from "./services/watchAccess.ts";
import type { IWatchAccessArgs } from "./interfaces/IWatchAccessArgs.ts";

const session: IHostSession = {
  principal: { id: "01900000-0000-7310-8000-000000000000", type: "user", displayName: "Ada" },
  tenant: { id: "01900000-0001-7310-8000-000000000000", name: "Kestrel Logistics" },
  permissions: ["notes.use"],
  language: "en",
};

const notes: IHostModule = { slug: "notes", name: "Notes", position: 0 };

/** What the platform answers: the user, the tenant, the permissions and the modules, or an error. */
interface PlatformState {
  permissions: string[];
  modules: IHostModule[];
  userId?: string;
  error?: FundusError;
}

/** A platform that answers from `state`. */
function platform(state: PlatformState) {
  return async (input: string | URL | Request) => {
    if (state.error !== undefined) throw state.error;
    const path = input instanceof Request ? input.url : input.toString();
    if (path.startsWith("/api/platform/v1/auth/me")) {
      return Response.json({
        data: {
          id: state.userId ?? session.principal.id,
          attributes: { displayName: "Ada", locale: "en" },
          relationships: { effectivePermissions: { data: state.permissions.map((id) => ({ id })) } },
        },
      });
    }
    if (path === "/api/platform/v1/organization") {
      return Response.json({ data: { id: session.tenant.id, attributes: { name: "Kestrel Logistics" } } });
    }
    return Response.json({
      data: state.modules.map(({ slug, name, position }) => ({ id: slug, attributes: { name, position } })),
    });
  };
}

/** Watches with spies for every outcome. */
function watch(fetch: IWatchAccessArgs["fetch"], extra: Partial<IWatchAccessArgs> = {}) {
  const spies = {
    onRestart: vi.fn<() => void>(),
    onPermissions: vi.fn<(permissions: readonly string[]) => void>(),
    onModules: vi.fn<() => void>(),
  };
  const stop = watchAccess({ fetch, session, modules: [notes], ...spies, ...extra });
  return { ...spies, stop };
}

/** Lets the check that a `visibilitychange` started finish. */
async function becomeVisible() {
  document.dispatchEvent(new Event("visibilitychange"));
  await vi.waitFor(() => new Promise((resolve) => setTimeout(resolve, 10)));
}

afterEach(() => vi.useRealTimers());

describe("watching access", () => {
  it("hands on changed permissions without starting again, each change once", async () => {
    const state: PlatformState = { permissions: ["notes.use"], modules: [notes] };
    const { onRestart, onPermissions, onModules, stop } = watch(platform(state));
    await becomeVisible();
    expect(onPermissions).not.toHaveBeenCalled();
    state.permissions = [];
    await becomeVisible();
    await becomeVisible();
    expect(onPermissions.mock.calls).toEqual([[[]]]);
    state.permissions = ["notes.use", "mcp-gateway.use"];
    await becomeVisible();
    expect(onPermissions.mock.calls.at(-1)).toEqual([["notes.use", "mcp-gateway.use"]]);
    expect(onRestart).not.toHaveBeenCalled();
    expect(onModules).not.toHaveBeenCalled();
    stop();
  });

  it("tells once that the modules changed: registered, changed or removed", async () => {
    const state: PlatformState = { permissions: ["notes.use"], modules: [notes] };
    const { onModules, onRestart, stop } = watch(platform(state));
    await becomeVisible();
    expect(onModules).not.toHaveBeenCalled();
    state.modules = [notes, { slug: "x-invoices", name: "Invoices", position: 1 }];
    await becomeVisible();
    state.modules = [];
    await becomeVisible();
    expect(onModules).toHaveBeenCalledTimes(1);
    expect(onRestart).not.toHaveBeenCalled();
    stop();
  });

  it("starts again when the session ended or another user is signed in, not when the platform is unreachable", async () => {
    const state: PlatformState = {
      permissions: ["notes.use"],
      modules: [notes],
      error: new FundusError("unavailable", "down", { status: 503 }),
    };
    const { onRestart, stop } = watch(platform(state));
    await becomeVisible();
    expect(onRestart).not.toHaveBeenCalled();
    state.error = new FundusError("unauthenticated", "signed out", { status: 401 });
    await becomeVisible();
    await becomeVisible();
    expect(onRestart).toHaveBeenCalledTimes(1);
    stop();
    const other = watch(platform({ permissions: ["notes.use"], modules: [notes], userId: "someone-else" }));
    await becomeVisible();
    expect(other.onRestart).toHaveBeenCalledTimes(1);
    expect(other.onPermissions).not.toHaveBeenCalled();
    other.stop();
  });

  it("checks at once on an access event", async () => {
    const state: PlatformState = { permissions: ["notes.use"], modules: [notes] };
    let onEvent: (() => void) | undefined;
    const { onPermissions, stop } = watch(platform(state), {
      checkOn: (check) => {
        onEvent = check;
      },
    });
    // An event about a change an admin made to someone else.
    onEvent?.();
    await vi.waitFor(() => new Promise((resolve) => setTimeout(resolve, 10)));
    expect(onPermissions).not.toHaveBeenCalled();
    state.permissions = [];
    onEvent?.();
    await vi.waitFor(() => expect(onPermissions).toHaveBeenCalledTimes(1));
    stop();
  });

  it("checks once more when an event arrives during a check", async () => {
    const state: PlatformState = { permissions: ["notes.use"], modules: [notes] };
    const releasing: { release?: () => void } = {};
    const released = new Promise<void>((resolve) => {
      releasing.release = resolve;
    });
    let reading = false;
    let first = true;
    const answering = platform(state);
    const fetch = async (input: string | URL | Request) => {
      if (!first) return answering(input);
      first = false;
      reading = true;
      // The first check reads the session before the change and waits.
      const answer = await answering(input);
      await released;
      return answer;
    };
    let onEvent: (() => void) | undefined;
    const { onPermissions, stop } = watch(fetch, {
      checkOn: (check) => {
        onEvent = check;
      },
    });
    onEvent?.();
    await vi.waitFor(() => expect(reading).toBe(true));
    state.permissions = [];
    onEvent?.();
    releasing.release?.();
    await vi.waitFor(() => expect(onPermissions).toHaveBeenCalledTimes(1));
    stop();
  });

  it("checks every minute", async () => {
    vi.useFakeTimers();
    const { onPermissions, stop } = watch(platform({ permissions: [], modules: [notes] }));
    await vi.advanceTimersByTimeAsync(60_000);
    expect(onPermissions).toHaveBeenCalledTimes(1);
    stop();
  });
});

describe("watching access when the platform misbehaves", () => {
  it("hands on withdrawn permissions even when the modules cannot be read", async () => {
    const base = platform({ permissions: [], modules: [notes] });
    const fetch = async (input: string | URL | Request) => {
      if ((input instanceof Request ? input.url : input.toString()).includes("/organization/modules")) {
        throw new FundusError("unavailable", "down", { status: 503 });
      }
      return base(input);
    };
    const { onPermissions, onModules, onRestart, stop } = watch(fetch);
    await becomeVisible();
    expect(onPermissions).toHaveBeenCalledTimes(1);
    expect(onModules).not.toHaveBeenCalled();
    expect(onRestart).not.toHaveBeenCalled();
    stop();
  });

  it("starts again when the tenant is gone", async () => {
    const error = new FundusError("not_found", "gone", { status: 404 });
    const { onRestart, stop } = watch(platform({ permissions: [], modules: [], error }));
    await becomeVisible();
    expect(onRestart).toHaveBeenCalledTimes(1);
    stop();
  });

  it("does not let a stalled check block the next one", async () => {
    vi.useFakeTimers();
    let stalled = true;
    const answering = platform({ permissions: [], modules: [notes] });
    const fetch = (input: string | URL | Request) =>
      stalled ? new Promise<Response>(() => {}) : answering(input);
    const { onPermissions, stop } = watch(fetch);
    await vi.advanceTimersByTimeAsync(60_000);
    stalled = false;
    await vi.advanceTimersByTimeAsync(60_000);
    expect(onPermissions).toHaveBeenCalledTimes(1);
    stop();
  });
});
