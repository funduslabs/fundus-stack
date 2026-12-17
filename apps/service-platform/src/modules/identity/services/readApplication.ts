import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import { permissionMissingError } from "../../../shared/authorization/permissionMissingError.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { Application } from "../interfaces/Application.ts";
import type { ApplicationIdInput } from "../interfaces/ApplicationIdInput.ts";
import { findApplication } from "../repositories/findApplication.ts";
import { canManageApplications } from "./canManageApplications.ts";

/**
 * Reads one application of the organization; needs
 * `platform.manage_applications` (`403`); a missing one is `404`.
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
