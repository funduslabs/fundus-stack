import { useDatabase, waitUntil } from "@fundusstack/testing";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { superuserUrl } from "./superuserUrl.ts";

/**
 * Waits until the outbox and the deliveries to internal subscribers of the scenario's
 * database hold nothing that is still due. A start without operators emits
 * `platform.product.enabled` for every tenant the run created so far, and the
 * messages of the scenarios that follow queue behind them, so the step that
 * starts it absorbs that one-off cost instead of the assertions after it.
 * Deliveries of a tenant that is not active wait for it, so they are no backlog.
 */
export async function waitForEventBacklog(world: PlatformWorld, timeoutMs: number): Promise<void> {
  await waitUntil(
    async () => {
      const [row] = await useDatabase(
        superuserUrl(world),
        (sql) =>
          sql<
            { due: number }[]
          >`select (select count(*) from platform.outbox_message where status = 'pending') + (select count(*) from platform.webhooks_delivery where subscriber is not null and next_attempt_at is not null and exists (select 1 from platform.tenancy_tenant where tenancy_tenant.id = webhooks_delivery.tenant_id and tenancy_tenant.status = 'active')) as due`,
      );
      return Number(row?.due) === 0 ? true : undefined;
    },
    { timeoutMs, description: "the outbox and the deliveries to internal subscribers to be worked off" },
  );
}
