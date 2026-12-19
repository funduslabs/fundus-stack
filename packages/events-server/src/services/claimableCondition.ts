/**
 * The SQL condition (on the alias `candidate`) a message must meet to be
 * claimed: pending, due and held by no replica. With `reserved`, a message
 * reserved for the request that queued it (`reserveTenantRelationshipsStatement`:
 * locked, but never attempted) counts as held by no replica, too. A
 * relationship message also waits while an older relationship message of
 * its tenant is pending, even one in backoff, so relationship changes reach
 * SpiceDB in the order they were queued and a retried grant never
 * overtakes a later revoke. An event waits while an older relationship
 * message of its tenant is held, by a replica that claimed it or by the
 * request that reserved it, so its consumers see the relationships queued
 * before it; one in backoff does not hold it up. An older one in the same
 * batch is not held yet, and is delivered first.
 *
 * @param table - The name of the outbox table the condition applies to.
 * @param input - Whether messages reserved for the request that queued them count as claimable; defaults to `false`.
 * @returns The SQL condition, to be used in a `where` clause.
 */
export function claimableCondition(table: string, input: { readonly isReserved?: boolean } = {}): string {
  const unheld =
    input.isReserved === true
      ? "(candidate.locked_until is null or candidate.locked_until < now() or candidate.attempts = 0)"
      : "(candidate.locked_until is null or candidate.locked_until < now())";
  return `candidate.status = 'pending' and candidate.available_at <= now()
    and ${unheld}
    and (candidate.payload->>'kind' not in ('relationshipWrite', 'relationshipDelete') or not exists (
      select 1 from ${table} earlier
      where earlier.tenant_id = candidate.tenant_id and earlier.status = 'pending'
        and earlier.payload->>'kind' in ('relationshipWrite', 'relationshipDelete')
        and earlier.position < candidate.position
    ))
    and (candidate.payload->>'kind' <> 'event' or not exists (
      select 1 from ${table} held
      where held.tenant_id = candidate.tenant_id and held.status = 'pending'
        and held.payload->>'kind' in ('relationshipWrite', 'relationshipDelete')
        and held.position < candidate.position and held.locked_until > now()
    ))`;
}
