/**
 * The SQL condition (on the alias `candidate`) a message must meet to be
 * claimed: pending, due and held by no replica. A relationship message
 * also waits while an older relationship message of its tenant is pending,
 * even one in backoff, so relationship changes reach SpiceDB in the order
 * they were queued and a retried grant never overtakes a later revoke.
 */
export function claimableCondition(table: string): string {
  return `candidate.status = 'pending' and candidate.available_at <= now()
    and (candidate.locked_until is null or candidate.locked_until < now())
    and (candidate.payload->>'kind' not in ('relationshipWrite', 'relationshipDelete') or not exists (
      select 1 from ${table} earlier
      where earlier.tenant_id = candidate.tenant_id and earlier.status = 'pending'
        and earlier.payload->>'kind' in ('relationshipWrite', 'relationshipDelete')
        and earlier.position < candidate.position
    ))`;
}
