import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IAssociatedData } from "../../secrets/interfaces/IAssociatedData.ts";
import type { IReadAuthorizationState } from "../interfaces/IReadAuthorizationState.ts";

/**
 * The associated data of a `state`: the person who started and their
 * browser session, so the callback only works in that session. An empty
 * session binding is a programming error.
 *
 * @param input - The person who started the authorization and their browser session binding.
 * @returns The associated data to encrypt the `state` with, or `internal` for an empty session binding.
 */
export function stateAssociatedDataOf(
  input: Pick<IReadAuthorizationState, "owner" | "sessionBinding">,
): IResult<IAssociatedData, IError<"internal">> {
  if (input.sessionBinding === "")
    return err({ code: "internal", detail: "sessionBinding must not be empty." });
  return ok({
    tenantId: input.owner.tenantId,
    principalId: input.owner.principalId,
    session: input.sessionBinding,
    use: "oauth_state",
  });
}
