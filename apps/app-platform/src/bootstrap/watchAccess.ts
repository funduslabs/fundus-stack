import { FundusError } from "@fundusstack/core";
import type { PlatformFetch } from "@fundusstack/module-sdk";
import type { HostProduct, HostSession } from "./interfaces.ts";
import { readProducts } from "./readProducts.ts";
import { readSession } from "./readSession.ts";

/** How often the host checks access while the page is visible. */
const CHECK_INTERVAL_MS = 60_000;

export interface WatchAccessInput {
  readonly fetch: PlatformFetch;
  readonly session: HostSession;
  readonly products: readonly HostProduct[];
  /** Called once when access changed or the session ended. */
  readonly onChange: () => void;
  /** Registers a check to run at once, e.g. on access events; the minute's check runs anyway. */
  readonly checkOn?: (check: () => void) => void;
}

/** How long one check may take before the next one may start. */
const CHECK_DEADLINE_MS = 15_000;

/** Errors that mean the session or the tenant is gone: start again rather than retry. */
const ENDED: ReadonlySet<string> = new Set(["unauthenticated", "not_found"]);

/** The user, the tenant and the effective permissions the host was started with. */
function sessionFingerprintOf(session: HostSession): string {
  return JSON.stringify([session.principal.id, session.tenant.id, [...session.permissions].toSorted()]);
}

/** Each product's module, navigation, commands and slot fills. */
function productsFingerprintOf(products: readonly HostProduct[]): string {
  return JSON.stringify(
    products.map(({ slug, version, status, module, navigation, commands, slotFills }) => ({
      slug,
      version,
      status,
      module,
      navigation,
      commands,
      slotFills,
    })),
  );
}

/**
 * Checks access again every minute while the page is visible and when it
 * becomes visible (ADR G-0016 §4.4): realtime events do not reach every
 * user whose access changed (a role changed by an admin, a product disabled by
 * an operator) and may be lost. `onChange` runs once when the
 * session or tenant is gone (`401`, `404`), the permissions differ (even
 * if the products cannot be read) or the products differ. Other failures
 * are ignored until the next check; a check that takes longer than 15 s no
 * longer blocks the next one. `checkOn` adds checks on demand, so an access
 * event loads the page again only when this user's access changed, not for
 * every change an admin makes. Returns the function that stops watching.
 */
export function watchAccess(input: WatchAccessInput): () => void {
  const startedSession = sessionFingerprintOf(input.session);
  const startedProducts = productsFingerprintOf(input.products);
  let changed = false;
  let running: Promise<void> | undefined;
  const compare = async () => {
    try {
      const session = await readSession(input.fetch, navigator.language);
      if (sessionFingerprintOf(session) !== startedSession) changed = true;
      else changed = productsFingerprintOf(await readProducts(input.fetch)) !== startedProducts;
    } catch (error) {
      changed = error instanceof FundusError && ENDED.has(error.code);
    }
    if (changed) input.onChange();
  };
  let again = false;
  const check = () => {
    if (changed || document.visibilityState === "hidden") return;
    // A check asked for while one runs may concern a change that one read too early: run once more.
    if (running !== undefined) {
      again = true;
      return;
    }
    const deadline = new Promise<void>((resolve) => setTimeout(resolve, CHECK_DEADLINE_MS));
    running = Promise.race([compare(), deadline]).finally(() => {
      running = undefined;
      if (again) {
        again = false;
        check();
      }
    });
  };
  const timer = setInterval(check, CHECK_INTERVAL_MS);
  input.checkOn?.(check);
  document.addEventListener("visibilitychange", check);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", check);
  };
}
