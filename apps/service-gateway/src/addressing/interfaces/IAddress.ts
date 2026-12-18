import type { IOperatorAddress } from "./IOperatorAddress.ts";
import type { ITenantAddress } from "./ITenantAddress.ts";

/** What the host of a request is: the operator address or the stored address of a tenant. */
export type IAddress = IOperatorAddress | ITenantAddress;
