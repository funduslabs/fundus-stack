import { FundusError } from "@funduslabs/core";
import type { PlatformFetch } from "@funduslabs/module-sdk";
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
}

/**
 * What the host was started with that decides what it loads: the user,
 * the tenant, the effective permissions and each product's module,
 * navigation and slot fills.
 */
function accessFingerprintOf(session: HostSession, products: readonly HostProduct[]): string {
  return JSON.stringify({
    principal: session.principal.id,
    tenant: session.tenant.id,
    permissions: [...session.permissions].toSorted(),
    products: products.map(({ slug, version, status, module, navigation, slotFills }) => ({
      slug,
      version,
      status,
      module,
      navigation,
      slotFills,
    })),
  });
}

/**
 * Checks access again every minute while the page is visible and when it
 * becomes visible (ADR G-0016 §4.4): realtime events do not reach every
 * user whose access changed (a role changed by an admin, a license
 * cancelled by its manager) and may be lost. When the session ended or
 * access differs from what the host was started with, `onChange` runs
 * once. Failures to read are ignored until the next check. Returns the
 * function that stops watching.
 */
export function watchAccess(input: WatchAccessInput): () => void {
  const started = accessFingerprintOf(input.session, input.products);
  let changed = false;
  let checking = false;
  const check = async () => {
    if (changed || checking || document.visibilityState === "hidden") return;
    checking = true;
    try {
      const session = await readSession(input.fetch, navigator.language);
      const products = await readProducts(input.fetch);
      changed = accessFingerprintOf(session, products) !== started;
    } catch (error) {
      changed = error instanceof FundusError && error.code === "unauthenticated";
    } finally {
      checking = false;
    }
    if (changed) input.onChange();
  };
  const timer = setInterval(() => void check(), CHECK_INTERVAL_MS);
  const onVisible = () => void check();
  document.addEventListener("visibilitychange", onVisible);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", onVisible);
  };
}
