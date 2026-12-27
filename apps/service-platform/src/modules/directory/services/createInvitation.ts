import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ICreateInvitationArgs } from "../interfaces/ICreateInvitationArgs.ts";
import type { IInvitation } from "../../../interfaces/IInvitation.ts";
import type { IInvitedUser } from "../../../interfaces/IInvitedUser.ts";
import { findOpenInvitationByEmail } from "../repositories/findOpenInvitationByEmail.ts";
import { findUserByEmail } from "../../../repositories/findUserByEmail.ts";
import { alreadyMemberError } from "./alreadyMemberError.ts";
import { countInvitationMail } from "./countInvitationMail.ts";
import { inviteUser } from "./inviteUser.ts";
import { openMailBatch } from "../../../services/openMailBatch.ts";
import { queueInvitationMail } from "../../../services/queueInvitationMail.ts";
import type { IMailLanguage } from "../../../interfaces/IMailLanguage.ts";
import type { IMailBatch } from "../../../interfaces/IMailBatch.ts";
import type { IQueueInvitationMailArgs } from "../../../interfaces/IQueueInvitationMailArgs.ts";
import type { IInviteUserArgs } from "../../../interfaces/IInviteUserArgs.ts";
import { requirePermissionHeld } from "./requirePermissionHeld.ts";
import { assertTeamsExist } from "./assertTeamsExist.ts";

/**
 * Invites an address to the organization with the roles it is given and
 * the teams it joins on acceptance, emits `platform.user.invited` and queues the
 * mail with the link in the same transaction. Needs `platform.manage_users` (`403`); roles
 * also need `platform.manage_access` and every permission they confer,
 * teams `platform.manage_teams` (`403` `permission_not_held`). An address
 * with a user or a pending invitation is `409`; unknown teams or roles are
 * `422`; more a day than the tenant may send is `429` (`countInvitationMail`).
 *
 * @param context - The context of the request.
 * @param input - The validated document and the writes of access.
 * @returns The invitation, or why it was not created.
 */
export async function createInvitation(
  context: IRequestContext,
  input: ICreateInvitationArgs,
): Promise<IResult<IInvitation, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_users" });
  if (!permitted.isOk) return permitted;
  if ((input.document.data.relationships?.teams?.data ?? []).length > 0) {
    const detail = "Inviting into teams needs platform.manage_teams.";
    const held = await requirePermissionHeld(context, { permission: "platform.manage_teams", detail });
    if (!held.isOk) return held;
  }
  const mails = await openMailBatch(tenant.value);
  if (!mails.isOk) return mails;
  const invitationMail = {
    mails: mails.value,
    language: tenant.value.defaultLocale,
    organizationName: tenant.value.name,
    host: context.url.host,
  };
  const invited = await runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => storeInvitation(context, transaction, { ...input, ...invitationMail }),
  });
  if (!invited.isOk) return invited;
  return ok(invited.value.invitation);
}

/**
 * Refuses a taken address, unknown roles or teams, stores the invitation,
 * queues its mail and emits `platform.user.invited`.
 */
async function storeInvitation(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: ICreateInvitationArgs & {
    readonly mails: IMailBatch;
    readonly language: IMailLanguage;
    readonly organizationName: string;
    readonly host: string;
  },
): Promise<IResult<IInvitedUser, IRequestError>> {
  const { attributes, relationships } = input.document.data;
  const email = attributes.email.toLowerCase();
  const teams = (relationships?.teams?.data ?? []).map((team) => team.id);
  const free = await assertAddressFree(transaction, email);
  if (!free.isOk) return free;
  const roles = await checkRoles(context, transaction, input);
  if (!roles.isOk) return roles;
  const known = await assertTeamsExist(transaction, teams);
  if (!known.isOk) return known;
  const invitedBy = context.principal?.id ?? null;
  return inviteWithMail(context, transaction, { ...input, email, roles: roles.value, teams, invitedBy });
}

/** Stores the invitation, queues its mail and emits `platform.user.invited`. */
async function inviteWithMail(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: Omit<IInviteUserArgs, "transaction"> & Omit<IQueueInvitationMailArgs, keyof IInvitedUser>,
): Promise<IResult<IInvitedUser, IRequestError>> {
  const invited = await inviteUser({ ...input, transaction });
  if (!invited.isOk) return invited;
  const counted = await countInvitationMail(context);
  if (!counted.isOk) return counted;
  const queued = await queueInvitationMail(transaction, { ...input, ...invited.value });
  if (!queued.isOk) return queued;
  await emitEvent(transaction, {
    type: "platform.user.invited",
    actor: principalActorOf(context),
    data: { invitationId: invited.value.invitation.id },
  });
  return invited;
}

/** Refuses an address of a user (`409` `already_member`) or of a pending invitation (`409` `already_invited`). */
async function assertAddressFree(
  transaction: ITenantTransaction,
  email: string,
): Promise<IResult<void, IRequestError>> {
  if ((await findUserByEmail(transaction, { email })) !== undefined) return err(alreadyMemberError());
  if ((await findOpenInvitationByEmail(transaction, { email })) !== undefined) {
    return err({
      code: "already_invited",
      detail: "The address has a pending invitation; resend it instead.",
      source: { pointer: "/data/attributes/email" },
    });
  }
  return ok(undefined);
}

/**
 * Checks the roles of `relationships.roles` the invitation gives.
 *
 * @param context - The context of the request.
 * @param transaction - The open transaction of the tenant.
 * @param input - The validated document and the writes of access.
 * @returns The roles, or why they cannot be given.
 */
function checkRoles(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: ICreateInvitationArgs,
): Promise<IResult<readonly string[], IRequestError>> {
  return input.access.checkInvitationRoles(context, {
    transaction,
    entries: input.document.data.relationships?.roles?.data ?? [],
  });
}
