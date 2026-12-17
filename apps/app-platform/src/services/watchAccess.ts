import { FundusError } from "@fundusstack/core";
import type { PlatformFetch } from "@fundusstack/module-sdk";
import type { HostModule, HostSession } from "../interfaces/hostState.ts";
import { readModules } from "./readModules.ts";
import { readSession } from "./readSession.ts";

/** How often the host checks access while the page is visible. */
const CHECK_INTERVAL_MS = 60_000;

export interface WatchAccessInput {
  readonly fetch: PlatformFetch;
  readonly session: HostSession;
  /** The modules the platform listed when the page started. */
  readonly modules: readonly HostModule[];
  /** Called once when the session ended or the user or tenant changed: the page must start again. */
  readonly onRestart: () => void;
  /** Called with the user's permissions whenever they changed. */
  readonly onPermissions: (permissions: readonly string[]) => void;
  /** Called once when a module was registered, changed or removed: it takes effect on the next page load. */
  readonly onModules: () => void;
  /** Registers a check to run at once, e.g. on access events; the minute's check runs anyway. */
  readonly checkOn?: (check: () => void) => void;
}

/** How long one check may take before the next one may start. */
const CHECK_DEADLINE_MS = 15_000;

/** Errors that mean the session or the tenant is gone: start again rather than retry. */
const ENDED: ReadonlySet<string> = new Set(["unauthenticated", "not_found"]);

/** The user and the tenant the host was started with. */
function identityOf(session: HostSession): string {
  return JSON.stringify([session.principal.id, session.tenant.id]);
}

/** The effective permissions, in any order. */
function permissionsOf(session: HostSession): string {
  return JSON.stringify([...session.permissions].toSorted());
}

/** The modules of the list, in its order. */
function modulesOf(modules: readonly HostModule[]): string {
  return JSON.stringify(modules.map(({ slug, name, position }) => [slug, name, position]));
}

/**
 * Checks access again every minute while the page is visible and when it
 * becomes visible: realtime events do not reach every user whose access
 * changed (a role changed by an admin, a module registered by another
 * owner) and may be lost. `onRestart` runs once when the session or tenant
 * is gone (`401`, `404`) or the user or tenant differ; `onPermissions` runs
 * when the permissions differ, so `isEnabled` of the modules runs again
 * without loading the page again; `onModules` runs once when the list of
 * modules differs. Other failures are ignored until the next check; a check
 * that takes longer than 15 s no longer blocks the next one. `checkOn` adds
 * checks on demand, e.g. on access events. Returns the function that stops watching.
 */
export function watchAccess(input: WatchAccessInput): () => void {
  const check = createCheck((stop) => createCompare(input, stop));
  const timer = setInterval(check, CHECK_INTERVAL_MS);
  input.checkOn?.(check);
  document.addEventListener("visibilitychange", check);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", check);
  };
}

/** One comparison of the session and the modules with those the page started with; `stop` ends the checks. */
function createCompare(input: WatchAccessInput, stop: () => void): () => Promise<void> {
  const identity = identityOf(input.session);
  const startedModules = modulesOf(input.modules);
  let permissions = permissionsOf(input.session);
  let modulesChanged = false;
  return async () => {
    try {
      const session = await readSession(input.fetch, navigator.language);
      if (identityOf(session) !== identity) return restartWith(input, stop);
      if (permissionsOf(session) !== permissions) {
        permissions = permissionsOf(session);
        input.onPermissions(session.permissions);
      }
      if (!modulesChanged && modulesOf(await readModules(input.fetch)) !== startedModules) {
        modulesChanged = true;
        input.onModules();
      }
    } catch (error) {
      if (error instanceof FundusError && ENDED.has(error.code)) restartWith(input, stop);
    }
    return undefined;
  };
}

/** Restarts the page once: no check runs after it. */
function restartWith(input: WatchAccessInput, stop: () => void): undefined {
  stop();
  input.onRestart();
  return undefined;
}

/**
 * A check that runs `compare` while the page is visible, one at a time and
 * at most 15 s long; a check asked for while one runs runs once more after it.
 */
function createCheck(compareOf: (stop: () => void) => () => Promise<void>): () => void {
  let restarting = false;
  const compare = compareOf(() => {
    restarting = true;
  });
  let running: Promise<void> | undefined;
  let again = false;
  const check = (): void => {
    if (restarting || document.visibilityState === "hidden") return;
    // A check asked for while one runs may concern a change that one read too early: run once more.
    if (running !== undefined) {
      again = true;
      return;
    }
    const deadline = new Promise<void>((resolve) => setTimeout(resolve, CHECK_DEADLINE_MS));
    running = Promise.race([compare(), deadline]).finally(() => {
      running = undefined;
      if (!again) return;
      again = false;
      check();
    });
  };
  return check;
}
