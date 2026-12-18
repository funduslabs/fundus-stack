import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { findRegisteredProduct } from "../../../services/findRegisteredProduct.ts";
import { platformSlug } from "../../../constants/platformSlug.ts";
import { isProductEnabled } from "../../../services/isProductEnabled.ts";
import type { CreateDelegationInput } from "../interfaces/CreateDelegationInput.ts";

/** Longest time a delegation may last: a user renews it rather than granting one without end. */
const MAX_DELEGATION_MS = 90 * 24 * 60 * 60 * 1000;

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
  context: RequestContext,
  input: CreateDelegationInput & { readonly tenantId: string },
): Promise<IResult<void, RequestError>> {
  if (!(await isEnabledService(context, input.tenantId, input.service))) {
    return invalid("service is not a service of the installation enabled for the organization.", "service");
  }
  for (const receiver of input.receivers) {
    const known = receiver === platformSlug || (await isEnabledService(context, input.tenantId, receiver));
    if (!known || receiver === input.service) {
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
async function isEnabledService(context: RequestContext, tenantId: string, slug: string): Promise<boolean> {
  if (findRegisteredProduct(context, slug) === undefined) return false;
  return isProductEnabled(context, { tenantId, product: slug });
}

/** The `422` of one attribute. */
function invalid(message: string, attribute: string): IResult<void, RequestError> {
  return err({
    code: "validation_failed",
    detail: message,
    source: { pointer: `/data/attributes/${attribute}` },
  });
}
