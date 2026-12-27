import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { actingServiceOf } from "../../../services/actingServiceOf.ts";

/** The pointer to the service account a document names. */
const CONSUMER_POINTER = "/data/relationships/consumer/data/id";

/**
 * The service account a new binding is for. A service binds secrets only to
 * itself, also when it acts for a user or a service account; a person names
 * the service.
 *
 * @param context - The context of the request.
 * @param requested - The service account the document names, if any.
 * @returns The service account, `403` for another one than the calling service, or `422` when a person names none.
 */
export function bindingConsumerOf(
  context: IRequestContext,
  requested: string | undefined,
): IResult<string, IRequestError> {
  const service = callingServiceOf(context);
  if (service !== undefined && requested !== undefined && requested !== service) {
    return err({ code: "forbidden", detail: "A service can bind secrets only to itself." });
  }
  const consumer = service ?? requested;
  if (consumer !== undefined) return ok(consumer);
  return err({
    code: "validation_failed",
    detail: "Name the service account that will use the secret.",
    source: { pointer: CONSUMER_POINTER },
  });
}

/** The service account that calls, for itself or for a user or another service account. */
function callingServiceOf(context: IRequestContext): string | undefined {
  const { principal } = context;
  return actingServiceOf(context) ?? (principal?.type === "service_account" ? principal.id : undefined);
}
