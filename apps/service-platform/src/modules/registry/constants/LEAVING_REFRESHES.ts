/**
 * How many times `durations.manifestRefresh` a product no longer configured
 * here still counts as registered since a replica last read it: longer than
 * one refresh, so that a slow one does not end it.
 */
export const LEAVING_REFRESHES = 3;
