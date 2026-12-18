import { toHttpError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { readPermittedUser } from "../../../services/readPermittedUser.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { AuthorizedApplication } from "../interfaces/AuthorizedApplication.ts";
import type { UserApplicationInput } from "../interfaces/UserApplicationInput.ts";
import { readAuthorizedApplications } from "./readAuthorizedApplications.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * One application a user has authorised. Needs `user#view_credentials`
 * (`403`); an unknown user or an application the user never authorised is
 * `404`.
 */
export async function readUserApplication(
  context: RequestContext,
  input: UserApplicationInput,
): Promise<AuthorizedApplication> {
  orThrowHttpError(
    await readPermittedUser(context, { userId: input.userId, permission: "view_credentials" }),
  );
  const rows = await readAuthorizedApplications(context, { userId: input.userId });
  const found = rows.find((row) => row.application.id === input.applicationId);
  if (found === undefined) throw toHttpError(notFoundError("The authorized application"));
  return found;
}
