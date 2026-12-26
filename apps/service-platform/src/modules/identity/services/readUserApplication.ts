import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { readPermittedUser } from "../../../services/readPermittedUser.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IAuthorizedApplication } from "../interfaces/IAuthorizedApplication.ts";
import type { IReadUserApplicationArgs } from "../interfaces/IReadUserApplicationArgs.ts";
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
  context: IRequestContext,
  input: IReadUserApplicationArgs,
): Promise<IResult<IAuthorizedApplication, IRequestError>> {
  const user = await readPermittedUser(context, { userId: input.userId, permission: "view_credentials" });
  if (!user.isOk) return user;
  const rows = await readAuthorizedApplications(context, { userId: input.userId });
  if (!rows.isOk) return rows;
  const found = rows.value.find((row) => row.application.id === input.applicationId);
  if (found === undefined) return err(notFoundError("The authorized application"));
  return ok(found);
}
