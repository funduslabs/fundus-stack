import type { INewServiceAccount } from "@fundusstack/platform-sdk";
import { expiryOf } from "../../../services/expiryOf.ts";
import type { INewServiceAccountRequest } from "../interfaces/INewServiceAccountRequest.ts";

/**
 * The service account to create from the form: trimmed, without an empty
 * description, expiring at the end of the day picked.
 *
 * @param request The form as submitted and its idempotency key.
 * @returns The input of `serviceAccounts.create`.
 */
export function newServiceAccountOf({
  draft,
  idempotencyKey,
}: INewServiceAccountRequest): INewServiceAccount {
  return {
    name: draft.name.trim(),
    ...(draft.description.trim() === "" ? {} : { description: draft.description.trim() }),
    ownerId: draft.ownerId ?? "",
    idempotencyKey,
    ...expiryOf(draft.expiresOn),
  };
}
