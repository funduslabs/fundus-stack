import type { OperatorAddress } from "./OperatorAddress.ts";
import type { TenantAddress } from "./TenantAddress.ts";

/** What the host of a request is: the operator address or the stored address of a tenant. */
export type Address = OperatorAddress | TenantAddress;
