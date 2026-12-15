import { notFoundError, permissionMissingError } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { Application } from "../interfaces/Application.ts";
import type { ApplicationIdInput } from "../interfaces/ApplicationIdInput.ts";
import { findApplication } from "../repositories/findApplication.ts";
import { canManageApplications } from "./canManageApplications.ts";

/**
 * Reads one application of the organization; a missing one, or any
 * without `platform.manage_applications`, is `404`.
 */
export async function readApplication(
  context: RequestContext,
  input: ApplicationIdInput,
): Promise<Application> {
  if (!(await canManageApplications(context))) throw permissionMissingError();
  const application = await withTenantTransaction(context, {
    tenantId: requestTenantOf(context).id,
    work: (transaction) => findApplication(transaction, input),
  });
  if (application === undefined) throw notFoundError("The application");
  return application;
}
