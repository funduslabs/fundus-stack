import type { SHARED_SINGLETONS } from "../constants/SHARED_SINGLETONS.ts";

/** A package shared as a strict singleton. */
export type ISharedSingletonPackage = keyof typeof SHARED_SINGLETONS;
