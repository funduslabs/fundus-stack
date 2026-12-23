import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { z } from "zod";
import { openMailBatch } from "../services/openMailBatch.ts";
import type { IMailBatch } from "../interfaces/IMailBatch.ts";
import { DIRECTORY_OPERATIONS } from "../modules/directory/services/DIRECTORY_OPERATIONS.ts";
import { findSetupTenant } from "../modules/tenancy/repositories/findSetupTenant.ts";
import { findTenantBySlug } from "../modules/tenancy/repositories/findTenantBySlug.ts";
import { resetOwnerAccessOfTenant } from "../modules/tenancy/services/resetOwnerAccessOfTenant.ts";
import type { ITenant } from "../interfaces/ITenant.ts";
import { resetUserCredentials } from "../modules/identity/services/resetUserCredentials.ts";
import type { IWorkContext } from "../interfaces/IWorkContext.ts";

/** How the command is called. */
const USAGE = "Usage: reset-owner-access <email> [<tenant slug>]";

/**
 * The command `reset-owner-access <email> [<tenant slug>]`: the break-glass
 * reset of a tenant owner's access (`resetOwnerAccessOfTenant`), for an
 * installation without operators. Without a slug it resets the owner of
 * the tenant of `platform.setup`. The owner with the address loses every
 * authenticator app, its recovery codes and its sessions and signs in with
 * an email code; an address without a user is invited as a new owner by
 * mail. Prints what it did and no secret; running it again does the same
 * again. Fails with the reason when it cannot: a wrong call, no such
 * tenant, an address of a user who is no owner, or a failed mail.
 *
 * @param context - The work context the reset runs in.
 * @param args - The arguments of the command line: the owner's address and an optional tenant slug.
 * @returns The message to print, or `invalid_request` with the usage or the reason.
 */
export default async function resetOwnerAccess(
  context: IWorkContext,
  args: readonly string[],
): Promise<IResult<string, IRequestError>> {
  const [address, slug, ...rest] = args;
  const email = z.email().safeParse(address);
  if (!email.success || rest.length > 0) return refused(USAGE);
  const found = await tenantOf(slug);
  if (!found.isOk) return found;
  const tenant = found.value;
  const mails = await openMailBatch(tenant.id);
  if (!mails.isOk) return mails;
  const result = await resetOwnerAccessOfTenant(context, {
    mails: mails.value,
    tenant,
    email: email.data,
    actor: { type: "system" },
    resetUserCredentials,
    directory: DIRECTORY_OPERATIONS,
  });
  if (!result.isOk) return result;
  const reset = result.value;
  if (reset.kind === "reset") {
    return ok(
      `Reset the access of ${email.data} to ${tenant.name}: deleted ${reset.deletedFactorIds.length} ` +
        "authenticator apps with their recovery codes and ended every session. They sign in with an email code.",
    );
  }
  return mailOwnerInvitation(email.data, tenant, mails.value);
}

/** Sends the kept invitation mail of a new owner of the tenant, if any, and says what the command did. */
async function mailOwnerInvitation(
  email: string,
  tenant: ITenant,
  mails: IMailBatch,
): Promise<IResult<string, IRequestError>> {
  const sent = await mails.send();
  if (!sent.isOk) {
    const reason = sent.error instanceof Error ? sent.error.message : String(sent.error);
    return refused(
      `Invited ${email} as a new owner of ${tenant.name}, but the mail failed: ${reason}. Run the command again.`,
    );
  }
  return ok(`Invited ${email} as a new owner of ${tenant.name}: the invitation is on its way by mail.`);
}

/** The tenant with the slug, or the tenant of `platform.setup` without one. */
async function tenantOf(slug: string | undefined): Promise<IResult<ITenant, IRequestError>> {
  if (slug === undefined) {
    const tenant = await findSetupTenant();
    if (tenant === undefined)
      return refused(`platform.setup has created no tenant. Name the tenant. ${USAGE}`);
    return ok(tenant);
  }
  const tenant = await findTenantBySlug(slug);
  if (tenant === undefined) return refused(`No tenant has the slug "${slug}".`);
  return ok(tenant);
}

/** The failure of the command, with the reason it prints. */
function refused(detail: string): IResult<never, IRequestError> {
  return err({ code: "invalid_request", detail });
}
