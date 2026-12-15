import { FundusError } from "@fundusstack/core";
import type { AssociatedData } from "../interfaces/AssociatedData.ts";
import type { ReadAuthorizationStateInput } from "./interfaces/ReadAuthorizationStateInput.ts";

/**
 * The associated data of a `state`: the person who started and their
 * browser session, so the callback only works in that session. An empty
 * session binding is a programming error.
 */
export function stateAssociatedDataOf(
  input: Pick<ReadAuthorizationStateInput, "owner" | "sessionBinding">,
): AssociatedData {
  if (input.sessionBinding === "") throw new FundusError("internal", "sessionBinding must not be empty.");
  return {
    tenantId: input.owner.tenantId,
    principalId: input.owner.principalId,
    session: input.sessionBinding,
    use: "oauth_state",
  };
}
