/**
 * The SQL condition (on the alias `candidate`) a message must meet to be
 * claimed: pending, due and held by no replica. With `reserved`, a message
 * reserved for the request that queued it (`reserveTenantRelationshipsStatement`:
 * locked, but never attempted) counts as held by no replica, too. A
 * relationship message also waits while an older relationship message of
 * its tenant is pending, even one in backoff, so relationship changes reach
 * SpiceDB in the order they were queued and a retried grant never
 * overtakes a later revoke.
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
    ))`;
}
