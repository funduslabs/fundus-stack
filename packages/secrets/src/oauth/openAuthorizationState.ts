import { FundusError } from "@funduslabs/core";
import { decryptSecret } from "../decryptSecret.ts";
import { authorizationStateSchema } from "./authorizationStateSchema.ts";
import type { AuthorizationStatePayload } from "./interfaces/AuthorizationStatePayload.ts";
import type { OAuthContext } from "./interfaces/OAuthContext.ts";
import type { ReadAuthorizationStateInput } from "./interfaces/ReadAuthorizationStateInput.ts";
import { stateAssociatedDataOf } from "./stateAssociatedDataOf.ts";

/**
 * The payload of a `state`. A state that was changed, started by another
 * person or tenant, or has expired is `oauth_state_invalid`.
 */
export function openAuthorizationState(
  context: OAuthContext,
  input: ReadAuthorizationStateInput,
): AuthorizationStatePayload {
  let text: string;
  try {
    text = decryptSecret({
      keyRing: context.keyRing,
      ciphertext: input.state,
      associatedData: stateAssociatedDataOf(input.owner),
    });
  } catch {
    throw invalid("The authorization state is invalid or belongs to another person.");
  }
  const parsed = authorizationStateSchema.safeParse(JSON.parse(text));
  if (!parsed.success) throw invalid("The authorization state is invalid.");
  if (parsed.data.exp <= Date.now()) throw invalid("The authorization has expired; start again.");
  return parsed.data;
}

/** The error for a state that cannot be used. */
function invalid(message: string): FundusError {
  return new FundusError("oauth_state_invalid", message, { status: 400 });
}
