import { AsyncLocalStorage } from "node:async_hooks";
import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";

/**
 * The tenant whose transaction the running code is part of, `undefined`
 * outside of one (`runTenantTransaction`, `withTenantTransaction`). Code that
 * may run inside and outside of a transaction asks it before it opens another
 * one: that would take a second connection of the pool while the first is
 * held, and enough requests that do so at once wait for each other for good.
 * What the transaction checked holds for that code only while two things are
 * true: work inside a transaction uses the request context the transaction was
 * opened with, and it does not outlive the transaction. So never start work
 * inside one without waiting for it.
 */
export const useOpenTransactions: IMemoized<AsyncLocalStorage<string>> = memoize(
  () => new AsyncLocalStorage<string>(),
);
