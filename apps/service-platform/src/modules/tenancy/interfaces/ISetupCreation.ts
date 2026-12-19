import type { ITenantWithOwner } from "./ITenantWithOwner.ts";

/** What the transaction of `createSetupTenant` did. */
export type ISetupCreation = ITenantWithOwner | "created" | "occupied" | "deleted";
