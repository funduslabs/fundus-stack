import { toHttpError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { permissionMissingError } from "../../../errors/permissionMissingError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { Application } from "../interfaces/Application.ts";
import type { ApplicationIdInput } from "../interfaces/ApplicationIdInput.ts";
import { findApplication } from "../repositories/findApplication.ts";
import { canManageApplications } from "./canManageApplications.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Reads one application of the organization; needs
 * `platform.manage_applications` (`403`); a missing one is `404`.
 */
export async function readApplication(
  context: RequestContext,
  input: ApplicationIdInput,
): Promise<Application> {
  if (!(await canManageApplications(context))) throw toHttpError(permissionMissingError());
  const application = await withTenantTransaction(context, {
    tenantId: orThrowHttpError(requestTenantOf(context)).id,
    work: (transaction) => findApplication(transaction, input),
  });
  if (application === undefined) throw toHttpError(notFoundError("The application"));
  return application;
}
