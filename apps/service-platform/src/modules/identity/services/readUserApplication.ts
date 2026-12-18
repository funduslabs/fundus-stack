import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { readPermittedUser } from "../../../services/readPermittedUser.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { AuthorizedApplication } from "../interfaces/AuthorizedApplication.ts";
import type { UserApplicationInput } from "../interfaces/UserApplicationInput.ts";
import { readAuthorizedApplications } from "./readAuthorizedApplications.ts";

/**
 * One application a user has authorised. Needs `user#view_credentials`
 * (`403`); an unknown user or an application the user never authorised is
 * `404`.
 *
 * @param context - The context of the request.
 * @param input - The user and the application.
 * @returns The authorized application, or why it cannot be read.
 */
export async function readUserApplication(
  context: RequestContext,
  input: UserApplicationInput,
): Promise<IResult<AuthorizedApplication, IRequestError>> {
  const user = await readPermittedUser(context, { userId: input.userId, permission: "view_credentials" });
  if (!user.isOk) return user;
  const rows = await readAuthorizedApplications(context, { userId: input.userId });
  if (!rows.isOk) return rows;
  const found = rows.value.find((row) => row.application.id === input.applicationId);
  if (found === undefined) return err(notFoundError("The authorized application"));
  return ok(found);
}
