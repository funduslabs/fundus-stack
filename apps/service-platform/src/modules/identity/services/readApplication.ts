import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { Application } from "../interfaces/Application.ts";
import type { ApplicationIdInput } from "../interfaces/ApplicationIdInput.ts";
import { findApplication } from "../repositories/findApplication.ts";
import { applicationsTenantOf } from "./applicationsTenantOf.ts";

/**
 * Reads one application of the organization; needs
 * `platform.manage_applications` (`403`); a missing one is `404`.
 *
 * @param context - The context of the request.
 * @param input - The application.
 * @returns The application, or why it cannot be read.
 */
export async function readApplication(
  context: RequestContext,
  input: ApplicationIdInput,
): Promise<IResult<Application, IRequestError>> {
  const tenant = await applicationsTenantOf(context);
  if (!tenant.isOk) return tenant;
  const application = await withTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => findApplication(transaction, input),
  });
  if (application === undefined) return err(notFoundError("The application"));
  return ok(application);
}
