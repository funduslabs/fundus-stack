import { attemptSync, err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { authorizationStateSchema } from "../schemas/authorizationStateSchema.ts";
import type { IAuthorizationStatePayload } from "../interfaces/IAuthorizationStatePayload.ts";
import type { IOAuthContext } from "../interfaces/IOAuthContext.ts";
import type { IReadAuthorizationState } from "../interfaces/IReadAuthorizationState.ts";
import { stateAssociatedDataOf } from "./stateAssociatedDataOf.ts";
import { decryptWithKeyRings } from "./decryptWithKeyRings.ts";

/**
 * The payload of a `state`. A state that was changed, started by another
 * person or tenant, or has expired is `oauth_state_invalid`.
 *
 * @param context - The client's configuration with the key rings.
 * @param input - The `state` text and the person and session binding it must match.
 * @returns The decrypted payload, or `oauth_state_invalid`.
 */
export function openAuthorizationState(
  context: IOAuthContext,
  input: IReadAuthorizationState,
): IResult<IAuthorizationStatePayload, IError> {
  const associatedData = stateAssociatedDataOf(input);
  if (!associatedData.isOk) return associatedData;
  const text = decryptWithKeyRings(context, {
    ciphertext: input.state,
    associatedData: associatedData.value,
  });
  if (!text.isOk) return invalid("The authorization state is invalid or belongs to another person.");
  const json = attemptSync((): unknown => JSON.parse(text.value));
  const parsed = authorizationStateSchema.safeParse(json.isOk ? json.value : undefined);
  if (!parsed.success) return invalid("The authorization state is invalid.");
  if (parsed.data.exp <= Date.now()) return invalid("The authorization has expired; start again.");
  return ok(parsed.data);
}

/** The error for a state that cannot be used. */
function invalid(detail: string): IResult<never, IError<"oauth_state_invalid">> {
  return err({ code: "oauth_state_invalid", detail });
}
