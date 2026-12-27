import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ICreateSecretBindingArgs } from "../interfaces/ICreateSecretBindingArgs.ts";
import { declaredSecretsOf } from "./declaredSecretsOf.ts";

/**
 * Whether the service account is that of a service of the tenant, and its
 * manifest declares the name the binding is for.
 *
 * @param transaction - The transaction of the tenant.
 * @param consumer - The service account.
 * @param input - The binding.
 * @returns Nothing, or `422`.
 */
export async function assertConsumerFits(
  transaction: ITenantTransaction,
  consumer: string,
  input: ICreateSecretBindingArgs,
): Promise<IResult<void, IRequestError>> {
  const declared = await declaredSecretsOf(transaction, consumer);
  if (declared === undefined) {
    return err({
      code: "grantee_unknown",
      detail: "The organization has no service with this service account.",
      source: { pointer: "/data/relationships/consumer/data/id" },
    });
  }
  const { declaredName } = input;
  if (declaredName === undefined || declared.some(({ name }) => name === declaredName)) return ok(undefined);
  return err({
    code: "validation_failed",
    detail: "The manifest of the service does not declare a secret of this name.",
    source: { pointer: "/data/attributes/declaredName" },
  });
}
