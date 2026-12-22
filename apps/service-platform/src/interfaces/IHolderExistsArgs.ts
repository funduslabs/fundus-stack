import type { ITenantTransaction } from "./ITenantTransaction.ts";

/** Input of the directory's `holderExists`. */
export interface IHolderExistsArgs {
  /** The open transaction of the request's tenant. */
  readonly transaction: ITenantTransaction;
  /** The user, team or service account. */
  readonly holder: {
    /** The kind of principal. */
    readonly type: "user" | "team" | "service_account";
    /** Its UUID. */
    readonly id: string;
  };
}
