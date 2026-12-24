import type { IOperatorAddress } from "./IOperatorAddress.ts";
import type { IServiceAddress } from "./IServiceAddress.ts";
import type { ITenantAddress } from "./ITenantAddress.ts";

/** What the host of a request is: the operator address, the address of one service or the stored address of a tenant. */
export type IAddress = IOperatorAddress | IServiceAddress | ITenantAddress;
