import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { z } from "zod";
import { resetOperatorAccess as resetAccess } from "../modules/identity/services/resetOperatorAccess.ts";
import type { IWorkContext } from "../interfaces/IWorkContext.ts";

/** How the command is called. */
const USAGE = "Usage: reset-operator-access <email>";

/**
 * The command `reset-operator-access <email>`: for an operator of
 * `platform.operators` without authenticator app and recovery codes. Ends
 * the operator's sessions and deletes the authenticator apps with their
 * recovery codes (`resetOperatorAccess`), so the next sign-in enrols a new
 * app. Prints what it did and no secret; running it again does the same
 * again. Fails with the reason for a wrong call or an address that is no
 * configured operator.
 *
 * @param context - The work context the reset runs in.
 * @param args - The arguments of the command line: the operator's address.
 * @returns The message to print, or `invalid_request` with the usage or the reason.
 */
export default async function resetOperatorAccess(
  context: IWorkContext,
  args: readonly string[],
): Promise<IResult<string, IRequestError>> {
  const [address, ...rest] = args;
  const email = z.email().safeParse(address);
  if (!email.success || rest.length > 0) return err({ code: "invalid_request", detail: USAGE });
  const reset = await resetAccess(context, { email: email.data });
  if (!reset.isOk) return reset;
  return ok(
    `Reset the access of the operator ${email.data}: deleted ${reset.value.deletedFactorIds.length} authenticator ` +
      `apps with their recovery codes and ended ${reset.value.revokedSessions} sessions. ` +
      "They enrol a new authenticator app at their next sign-in.",
  );
}
