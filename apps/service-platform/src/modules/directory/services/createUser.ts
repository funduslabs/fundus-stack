import { createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { assertAddressAllowed } from "../../../services/assertAddressAllowed.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ICreateUserArgs } from "../interfaces/ICreateUserArgs.ts";
import type { IGiveNewUserRolesArgs } from "../interfaces/IGiveNewUserRolesArgs.ts";
import type { IUser } from "../../../interfaces/IUser.ts";
import { toNewUserRelationships } from "./toNewUserRelationships.ts";
import { findUserByExternalId } from "../repositories/findUserByExternalId.ts";
import { insertUser } from "../repositories/insertUser.ts";
import { lockHandedOverDemo } from "../repositories/lockHandedOverDemo.ts";
import { alreadyMemberError } from "./alreadyMemberError.ts";
import { countInvitationMail } from "./countInvitationMail.ts";
import { externalIdTakenError } from "./externalIdTakenError.ts";
import { joinTeams } from "./joinTeams.ts";
import { requirePermissionHeld } from "./requirePermissionHeld.ts";
import { queueWelcomeMail } from "./queueWelcomeMail.ts";
import { openMailBatch } from "../../../services/openMailBatch.ts";
import type { IQueueWelcomeMailArgs } from "../interfaces/IQueueWelcomeMailArgs.ts";
import { assertTeamsExist } from "./assertTeamsExist.ts";

/**
 * Creates a user of the organization in one atomic step with its direct
 * roles (`platform.role.assigned`) and teams (`platform.team.member_added`), emits
 * `platform.user.created` and, unless `meta.shouldSendWelcomeEmail` is `false`, queues a
 * welcome mail in the same transaction. Needs `platform.manage_users` (`403`);
 * roles also need `platform.manage_access` and every permission they
 * confer, teams `platform.manage_teams` (`403` `permission_not_held`).
 * A taken address or `externalId` is `409`; unknown roles or teams are
 * `422`, and so is a real address in a demo that is not handed over
 * (`assertAddressAllowed`). A refusal rolls back everything the transaction wrote.
 *
 * @param context - The context of the request.
 * @param input - The validated document and the writes of access.
 * @returns The new user, or why it was not created.
 */
export async function createUser(
  context: IRequestContext,
  input: ICreateUserArgs,
): Promise<IResult<IUser, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const permitted = await checkCreationPermissions(context, input);
  if (!permitted.isOk) return permitted;
  const mails = await openMailBatch(tenant.value);
  if (!mails.isOk) return mails;
  const welcome =
    input.document.meta?.shouldSendWelcomeEmail === false
      ? undefined
      : {
          mails: mails.value,
          defaultLanguage: tenant.value.defaultLocale,
          organizationName: tenant.value.name,
          host: context.url.host,
        };
  const created = await runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => storeUser(context, transaction, { ...input, welcome }),
  });
  if (!created.isOk) return created;
  await applyQueuedRelationships(context, { tenantId: tenant.value.id });
  return created;
}

/** Checks `platform.manage_users`, and what roles and teams of the new user need. */
async function checkCreationPermissions(
  context: IRequestContext,
  input: ICreateUserArgs,
): Promise<IResult<void, IRequestError>> {
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_users" });
  if (!permitted.isOk) return permitted;
  return checkLinkagePermissions(context, input);
}

/** Checks what roles and teams of the new user need. */
async function checkLinkagePermissions(
  context: IRequestContext,
  input: ICreateUserArgs,
): Promise<IResult<void, IRequestError>> {
  const { relationships } = input.document.data;
  if ((relationships?.roles?.data ?? []).length > 0) {
    const detail = "Creating a user with roles needs platform.manage_access.";
    const held = await requirePermissionHeld(context, { permission: "platform.manage_access", detail });
    if (!held.isOk) return held;
  }
  if ((relationships?.teams?.data ?? []).length === 0) return ok(undefined);
  const detail = "Creating a user in teams needs platform.manage_teams.";
  return requirePermissionHeld(context, { permission: "platform.manage_teams", detail });
}

/** Inserts the user with its relationships, roles, teams and welcome mail and emits `platform.user.created`. */
async function storeUser(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: ICreateUserArgs & {
    readonly welcome: Omit<IQueueWelcomeMailArgs, "user"> | undefined;
  },
): Promise<IResult<IUser, IRequestError>> {
  const demo = await lockHandedOverDemo(transaction);
  const { attributes, relationships } = input.document.data;
  const teams = (relationships?.teams?.data ?? []).map((team) => team.id);
  const possible = await assertNewUserPossible(transaction, attributes);
  if (!possible.isOk) return possible;
  const known = await assertTeamsExist(transaction, teams);
  if (!known.isOk) return known;
  const user = await insertUser(transaction, {
    ...attributes,
    demo,
    id: createUuidV7(),
    email: attributes.email.toLowerCase(),
  });
  if (user === undefined) return err(alreadyMemberError());
  await enqueueRelationshipWrite(transaction, {
    resource: { type: "user", id: user.id },
    updates: toNewUserRelationships(user).filter(
      (update) => user.status === "active" || update.relationship.relation !== "member",
    ),
  });
  const actor = principalActorOf(context);
  await emitEvent(transaction, { type: "platform.user.created", actor, data: { userId: user.id } });
  const given = await giveRoles(context, { transaction, input, userId: user.id });
  if (!given.isOk) return given;
  await joinTeams(context, { transaction, userId: user.id, teamIds: teams, actor });
  const welcomed = await welcomeUser(context, transaction, { welcome: input.welcome, user });
  if (!welcomed.isOk) return welcomed;
  await reserveQueuedRelationships(transaction);
  return ok(user);
}

/** Queues the welcome mail, if one is to go out and the tenant may send another today (`countInvitationMail`). */
async function welcomeUser(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: { readonly welcome: Omit<IQueueWelcomeMailArgs, "user"> | undefined; readonly user: IUser },
): Promise<IResult<void, IRequestError>> {
  if (input.welcome === undefined) return ok(undefined);
  const counted = await countInvitationMail(context);
  if (!counted.isOk) return counted;
  return queueWelcomeMail(transaction, { ...input.welcome, user: input.user });
}

/** Refuses an address the tenant does not allow now (`422`) and an `externalId` another user of the tenant has (`409`). */
async function assertNewUserPossible(
  transaction: ITenantTransaction,
  attributes: { readonly email: string; readonly externalId?: string | null | undefined },
): Promise<IResult<void, IRequestError>> {
  const allowed = await assertAddressAllowed(transaction, attributes);
  if (!allowed.isOk) return allowed;
  const { externalId } = attributes;
  if (typeof externalId === "string" && (await findUserByExternalId(transaction, { externalId }))) {
    return err(externalIdTakenError("user"));
  }
  return ok(undefined);
}

/**
 * Gives the new user the roles of `relationships.roles`, if any.
 *
 * @param context - The context of the request.
 * @param args - The transaction, the request and the new user.
 * @returns Nothing, or why a role cannot be given.
 */
async function giveRoles(
  context: IRequestContext,
  args: IGiveNewUserRolesArgs,
): Promise<IResult<void, IRequestError>> {
  const roles = args.input.document.data.relationships?.roles?.data ?? [];
  if (roles.length === 0) return ok(undefined);
  const subject = { type: "user" as const, id: args.userId };
  const pointer = "/data/relationships/roles/data";
  return args.input.access.giveAssignments(context, {
    transaction: args.transaction,
    subject,
    kind: "role",
    entries: roles,
    pointer,
  });
}
