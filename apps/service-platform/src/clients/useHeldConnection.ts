import { AsyncLocalStorage } from "node:async_hooks";
import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import type { IHeldConnection } from "../interfaces/IHeldConnection.ts";

/**
 * The connection of the transaction the running code is part of, `undefined`
 * outside of one. `limitConnectionWait` sets it, and reports whoever asks for
 * another connection meanwhile.
 */
export const useHeldConnection: IMemoized<AsyncLocalStorage<IHeldConnection>> = memoize(
  () => new AsyncLocalStorage<IHeldConnection>(),
);
