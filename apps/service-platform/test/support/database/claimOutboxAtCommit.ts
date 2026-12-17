import { useDatabase } from "@fundusstack/testing";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { superuserUrl } from "./superuserUrl.ts";

/** How long the claims of the busy replica last: longer than a request waits for messages another replica holds. */
const CLAIM_MS = 5000;

/**
 * Plays a replica whose dispatcher claims every outbox message the moment
 * its transaction commits and is then busy for `CLAIM_MS`: a deferred
 * trigger leases each new message that is due and held by no one at the
 * commit, the way `claimMessagesStatement` does. `on` installs it, `off`
 * removes it; the messages it claimed return to the dispatcher when their
 * lease ends.
 */
export async function claimOutboxAtCommit(world: PlatformWorld, state: "on" | "off"): Promise<void> {
  await useDatabase(superuserUrl(world), async (sql) => {
    await sql`drop trigger if exists test_claim_at_commit on platform.outbox_message`;
    if (state === "off") return;
    await sql.unsafe(`create or replace function platform.test_claim_at_commit() returns trigger
language plpgsql security definer as $$
begin
  update platform.outbox_message
  set attempts = attempts + 1, locked_until = now() + interval '${CLAIM_MS} milliseconds'
  where tenant_id = new.tenant_id and id = new.id and status = 'pending' and available_at <= now()
    and (locked_until is null or locked_until < now());
  return null;
end $$`);
    await sql.unsafe(`create constraint trigger test_claim_at_commit after insert on platform.outbox_message
deferrable initially deferred for each row execute function platform.test_claim_at_commit()`);
  });
}
