import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { findRegisteredProduct } from "../../../services/findRegisteredProduct.ts";
import { PLATFORM_SLUG } from "../../../constants/PLATFORM_SLUG.ts";
import { isProductEnabled } from "../../../services/isProductEnabled.ts";
import type { ICreateDelegationArgs } from "../interfaces/ICreateDelegationArgs.ts";

/** Longest time a delegation may last, 90 days: a user renews it rather than granting one without end. */
const MAX_DELEGATION_MS = 7_776_000_000;

/**
 * Refuses (`422`) a delegation that is not bounded: the service must be one
 * of the installation that the tenant has enabled, every receiver the
 * platform or another such service, and the end in the future and at most
 * 90 days away.
 *
 * @param context - The context of the request.
 * @param input - The delegation and the tenant.
 * @returns Nothing, or the `422` of the first attribute that is not bounded.
 */
export async function assertDelegable(
  context: IRequestContext,
  input: ICreateDelegationArgs & { readonly tenantId: string },
): Promise<IResult<void, IRequestError>> {
  if (!(await isEnabledService(context, input.tenantId, input.service))) {
    return invalid("service is not a service of the installation enabled for the organization.", "service");
  }
  for (const receiver of input.receivers) {
    const isKnown = receiver === PLATFORM_SLUG || (await isEnabledService(context, input.tenantId, receiver));
    if (!isKnown || receiver === input.service) {
      return invalid(`${receiver} is not a receiver the service may call.`, "receivers");
    }
  }
  const remaining = input.expiresAt.getTime() - Date.now();
  if (remaining <= 0 || remaining > MAX_DELEGATION_MS) {
    return invalid("expiresAt must be in the future and at most 90 days away.", "expiresAt");
  }
  return ok(undefined);
}

/** Whether the slug names a service of the installation that the tenant has enabled. */
async function isEnabledService(context: IRequestContext, tenantId: string, slug: string): Promise<boolean> {
  if (findRegisteredProduct(slug) === undefined) return false;
  return isProductEnabled(context, { tenantId, product: slug });
}

/** The `422` of one attribute. */
function invalid(message: string, attribute: string): IResult<void, IRequestError> {
  return err({
    code: "validation_failed",
    detail: message,
    source: { pointer: `/data/attributes/${attribute}` },
  });
}
