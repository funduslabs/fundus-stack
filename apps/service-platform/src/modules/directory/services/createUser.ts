import { attempt, createUuidV7, err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ICreateUserArgs } from "../interfaces/ICreateUserArgs.ts";
import type { IUser } from "../../../interfaces/IUser.ts";
import { toNewUserRelationships } from "./toNewUserRelationships.ts";
import { findTeamIds } from "../repositories/findTeamIds.ts";
import { findUserByExternalId } from "../repositories/findUserByExternalId.ts";
import { insertUser } from "../repositories/insertUser.ts";
import { alreadyMemberError } from "./alreadyMemberError.ts";
import { externalIdTakenError } from "./externalIdTakenError.ts";
import { joinTeams } from "./joinTeams.ts";
import { requirePermissionHeld } from "./requirePermissionHeld.ts";
import { sendWelcomeMail } from "./sendWelcomeMail.ts";
import { unknownTeamError } from "./unknownTeamError.ts";

/**
 * Creates a user of the organization in one atomic step with its direct
 * roles (`platform.role.assigned`) and teams (`platform.team.member_added`), emits
 * `platform.user.created` and, unless `meta.shouldSendWelcomeEmail` is `false`, mails a
 * welcome after the commit. Needs `platform.manage_users` (`403`);
 * roles also need `platform.manage_access` and every permission they
 * confer, teams `platform.manage_teams` (`403` `permission_not_held`).
 * A taken address or `externalId` is `409`; unknown roles or teams are
 * `422`. A refusal rolls back everything the transaction wrote.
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
  const created = await runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => storeUser(context, transaction, input),
  });
  if (!created.isOk) return created;
  await applyQueuedRelationships(context, { tenantId: tenant.value.id });
  if (input.document.meta?.shouldSendWelcomeEmail !== false)
    await welcome(context, tenant.value, created.value);
  return created;
}

/** Checks `platform.manage_users`, and what roles and teams of the new user need. */
async function checkCreationPermissions(
  context: IRequestContext,
  input: ICreateUserArgs,
): Promise<IResult<void, IRequestError>> {
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_users" });
  if (!permitted.isOk) return permitted;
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

/** Inserts the user with its relationships, roles and teams and emits `platform.user.created`. */
async function storeUser(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: ICreateUserArgs,
): Promise<IResult<IUser, IRequestError>> {
  const { attributes, relationships } = input.document.data;
  const roles = relationships?.roles?.data ?? [];
  const teams = (relationships?.teams?.data ?? []).map((team) => team.id);
  const externalId = attributes.externalId;
  if (typeof externalId === "string" && (await findUserByExternalId(transaction, { externalId }))) {
    return err(externalIdTakenError("user"));
  }
  const existing = new Set(await findTeamIds(transaction, { teamIds: teams }));
  const unknown = teams.findIndex((id) => !existing.has(id));
  if (unknown !== -1) return err(unknownTeamError(unknown));
  const user = await insertUser(transaction, {
    ...attributes,
    id: createUuidV7(),
    email: attributes.email.toLowerCase(),
  });
  if (user === undefined) return err(alreadyMemberError());
  await enqueueRelationshipWrite(transaction, {
    updates: toNewUserRelationships(user).filter(
      (update) => user.status === "active" || update.relationship.relation !== "member",
    ),
  });
  const actor = principalActorOf(context);
  await emitEvent(transaction, { type: "platform.user.created", actor, data: { userId: user.id } });
  if (roles.length > 0) {
    const subject = { type: "user" as const, id: user.id };
    const pointer = "/data/relationships/roles/data";
    const given = await input.access.giveAssignments(context, {
      transaction,
      subject,
      kind: "role",
      entries: roles,
      pointer,
    });
    if (!given.isOk) return given;
  }
  await joinTeams(context, { transaction, userId: user.id, teamIds: teams, actor });
  await reserveQueuedRelationships(transaction);
  return ok(user);
}

/** Mails the new user a welcome; a failure is logged, the user stays. */
async function welcome(context: IRequestContext, tenant: ITenant, user: IUser): Promise<void> {
  const mail = { to: user.email, organizationName: tenant.name, host: context.url.host };
  const sent = await attempt(() => sendWelcomeMail(mail));
  if (!sent.isOk) context.logger.error("welcome mail failed", { userId: user.id, error: sent.error });
}
