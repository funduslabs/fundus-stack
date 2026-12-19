/**
 * How long after a `purge_due` event the platform emits it again while
 * services have not confirmed: a delivery that ran out of attempts would
 * otherwise leave the deletion waiting for good.
 */
export const PURGE_DUE_REPEAT_MS = 86_400_000;
