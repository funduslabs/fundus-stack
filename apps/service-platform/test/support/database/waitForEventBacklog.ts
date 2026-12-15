import { useDatabase, waitUntil } from "@fundusstack/testing";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { superuserUrl } from "./superuserUrl.ts";

/**
 * Waits until the outbox and the deliveries to products of the scenario's
 * database hold nothing that is still due. A start without operators emits
 * `platform.product.enabled` for every tenant the run created so far, and the
 * messages of the scenarios that follow queue behind them, so the step that
 * starts it absorbs that one-off cost instead of the assertions after it.
 */
export async function waitForEventBacklog(world: PlatformWorld, timeoutMs: number): Promise<void> {
  await waitUntil(
    async () => {
      const [row] = await useDatabase(
        superuserUrl(world),
        (sql) =>
          sql<
            { due: number }[]
          >`select (select count(*) from platform.outbox_message where status = 'pending') + (select count(*) from platform.webhooks_product_delivery where next_attempt_at is not null) as due`,
      );
      return Number(row?.due) === 0 ? true : undefined;
    },
    { timeoutMs, description: "the outbox and the deliveries to products to be worked off" },
  );
}
