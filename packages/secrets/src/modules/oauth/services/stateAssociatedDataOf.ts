import { err, type IError, type IResult, ok } from "@fundusstack/core";
import type { AssociatedData } from "../../../interfaces/AssociatedData.ts";
import type { ReadAuthorizationStateInput } from "../interfaces/ReadAuthorizationStateInput.ts";

/**
 * The associated data of a `state`: the person who started and their
 * browser session, so the callback only works in that session. An empty
 * session binding is a programming error.
 */
export function stateAssociatedDataOf(
  input: Pick<ReadAuthorizationStateInput, "owner" | "sessionBinding">,
): IResult<AssociatedData, IError<"internal">> {
  if (input.sessionBinding === "")
    return err({ code: "internal", detail: "sessionBinding must not be empty." });
  return ok({
    tenantId: input.owner.tenantId,
    principalId: input.owner.principalId,
    session: input.sessionBinding,
    use: "oauth_state",
  });
}
