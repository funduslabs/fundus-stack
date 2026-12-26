import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";

/**
 * How many clicks on "Talk to us" this process has reported since its start,
 * by the full name of the feature. Nothing in it says in which demo or by
 * whom.
 */
export const useDemoContacts: IMemoized<Map<string, number>> = memoize(() => new Map<string, number>());
