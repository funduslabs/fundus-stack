import type { ITenant } from "./ITenant.ts";

/** Whom mails belong to: a tenant, or the operators with the operator partition as `id`, who are no demo. */
export type IMailPartition = Pick<ITenant, "id" | "isDemo">;
