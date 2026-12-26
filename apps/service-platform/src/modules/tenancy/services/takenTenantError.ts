import { err, type IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { findTenantBySlug } from "../repositories/findTenantBySlug.ts";
import { slugTakenError } from "./slugTakenError.ts";
import { hostTakenError } from "./hostTakenError.ts";

/**
 * The `409` of a new tenant whose slug or address another tenant took.
 *
 * @param input - The slug and the address.
 * @returns `slug_taken`, or `host_taken` when no tenant has the slug.
 */
export async function takenTenantError(input: {
  readonly slug: string;
  readonly host: string;
}): Promise<IResult<never, IRequestError>> {
  if ((await findTenantBySlug(input.slug)) === undefined) return err(hostTakenError(input.host));
  return err(slugTakenError(input.slug));
}
