import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import type { IServiceAccount } from "../interfaces/IServiceAccount.ts";
import { fieldOf } from "./fieldOf.ts";
import { toResource } from "./toResource.ts";
import { serviceAccountSchema } from "../schemas/serviceAccountSchema.ts";

/**
 * A `service-accounts` resource object as a `ServiceAccount`, with the id of its owner when linked.
 *
 * @param value - The resource object of the answer, not yet checked.
 * @param operation - The operation that was answered, named in the error for a malformed object.
 * @returns The service account, or the error for an object that is not a service account.
 */
export function toServiceAccount(value: unknown, operation: string): IResult<IServiceAccount, IApiError> {
  const serviceAccount = toResource(value, {
    operation,
    type: "service-accounts",
    schema: serviceAccountSchema,
  });
  if (!serviceAccount.isOk) return serviceAccount;
  const ownerId = ownerIdOf(value);
  return ok(ownerId === undefined ? serviceAccount.value : { ...serviceAccount.value, ownerId });
}

/** The id of `relationships.owner.data`, if it links a user. */
function ownerIdOf(value: unknown): string | undefined {
  const owner = fieldOf(fieldOf(fieldOf(value, "relationships"), "owner"), "data");
  const id = fieldOf(owner, "id");
  return fieldOf(owner, "type") === "users" && typeof id === "string" && id !== "" ? id : undefined;
}
