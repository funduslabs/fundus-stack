import { notFoundError } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { AuthorizedApplication } from "../interfaces/AuthorizedApplication.ts";
import type { UserApplicationInput } from "../interfaces/UserApplicationInput.ts";
import { readAuthorizedApplications } from "./readAuthorizedApplications.ts";
import { userAllows } from "./userAllows.ts";

/**
 * One application a user has authorised; one never authorised, or any
 * the caller may not see (the user or `platform.manage_users`), is `404`.
 */
export async function readUserApplication(
  context: RequestContext,
  input: UserApplicationInput,
): Promise<AuthorizedApplication> {
  if (!(await userAllows(context, { userId: input.userId, permission: "view_credentials" }))) {
    throw notFoundError("The authorized application");
  }
  const rows = await readAuthorizedApplications(context, { userId: input.userId });
  const found = rows.find((row) => row.application.id === input.applicationId);
  if (found === undefined) throw notFoundError("The authorized application");
  return found;
}
