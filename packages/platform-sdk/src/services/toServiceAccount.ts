import type { IApiError } from "@fundusstack/api-client";
import { type IResult, ok } from "@fundusstack/core";
import type { IServiceAccount } from "../interfaces/IServiceAccount.ts";
import { toResource } from "./toResource.ts";

/** A `service-accounts` resource object as a `ServiceAccount`, with the id of its owner when linked. */
export function toServiceAccount(value: unknown, operation: string): IResult<IServiceAccount, IApiError> {
  const serviceAccount = toResource<IServiceAccount>(value, { operation, type: "service-accounts" });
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

/** A field of an object; `undefined` for anything else. */
function fieldOf(value: unknown, name: string): unknown {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>)[name] : undefined;
}
