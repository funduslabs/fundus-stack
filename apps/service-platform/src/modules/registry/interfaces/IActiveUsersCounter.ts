import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantProduct } from "../../../interfaces/ITenantProduct.ts";

/**
 * Counts the active users of a tenant who hold `<slug>.use`. The registry
 * knows who holds the permission (`holdersOfProduct`) but not which users
 * are active: the caller, which may read the directory, counts them.
 */
export interface IActiveUsersCounter {
  (input: ITenantProduct): Promise<IResult<number, IRequestError>>;
}
