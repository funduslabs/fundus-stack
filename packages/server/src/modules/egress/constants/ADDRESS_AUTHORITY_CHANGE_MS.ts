/**
 * How long a change refuses what the gateway cached for a tenant: longer than
 * any entry asked for before the change was committed lives, with a minute
 * for the transaction that makes it.
 */
export const ADDRESS_AUTHORITY_CHANGE_MS = 120_000;
