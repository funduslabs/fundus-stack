import type { IResult } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { TenantProductInput } from "../../../interfaces/TenantProductInput.ts";

/**
 * Counts the active users of a tenant who hold `<slug>.use`. The registry
 * knows who holds the permission (`holdersOfProduct`) but not which users
 * are active: the caller, which may read the directory, counts them.
 */
export type ActiveUsersCounter = (input: TenantProductInput) => Promise<IResult<number, IRequestError>>;
