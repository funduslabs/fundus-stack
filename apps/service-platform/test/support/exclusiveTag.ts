/**
 * Tag of the scenarios that pause a data store the workers of a run share
 * (PostgreSQL): such a scenario runs alone, and no other starts while it
 * runs (see `hooks.ts`); pausing PostgreSQL refuses a scenario without it.
 */
export const EXCLUSIVE_TAG = "@exclusive";
