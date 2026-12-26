import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import type { IToastStore } from "../interfaces/IToastStore.ts";
import { createToastStore } from "../services/createToastStore.ts";

/**
 * The toasts of the page. `@fundusstack/module-sdk/components` is a shared singleton of the
 * module contract, so the host and every module write to this one store.
 */
export const useToastStore: IMemoized<IToastStore> = memoize(createToastStore);
