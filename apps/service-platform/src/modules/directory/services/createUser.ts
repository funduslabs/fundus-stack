import { toHttpError } from "@fundusstack/server";
import { createUuidV7 } from "@fundusstack/core";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { hasTenantPermission } from "../../../services/hasTenantPermission.ts";
import { permissionNotHeldError } from "../../../errors/permissionNotHeldError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { CreateUserInput } from "../interfaces/CreateUserInput.ts";
import type { User } from "../../../interfaces/User.ts";
import type { UserCreation } from "../interfaces/UserCreation.ts";
import { toNewUserRelationships } from "./toNewUserRelationships.ts";
import { findTeamIds } from "../repositories/findTeamIds.ts";
import { findUserByExternalId } from "../repositories/findUserByExternalId.ts";
import { insertUser } from "../repositories/insertUser.ts";
import { joinTeams } from "./joinTeams.ts";
import { sendWelcomeMail } from "./sendWelcomeMail.ts";
import { userCreationError } from "./userCreationError.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Creates a user of the organization in one atomic step with its direct
 * roles (`platform.role.assigned`) and teams (`platform.team.member_added`), emits
 * `platform.user.created` and, unless `meta.sendWelcomeEmail` is `false`, mails a
 * welcome after the commit. Needs `platform.manage_users` (`403`);
 * roles also need `platform.manage_access` and every permission they
 * confer, teams `platform.manage_teams` (`403` `permission_not_held`).
 * A taken address or `externalId` is `409`; unknown roles or teams are
 * `422`.
 */
export async function createUser(context: RequestContext, input: CreateUserInput): Promise<User> {
  const tenant = orThrowHttpError(requestTenantOf(context));
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.manage_users" }));
  const { attributes, relationships } = input.document.data;
  const roles = relationships?.roles?.data ?? [];
  const teams = (relationships?.teams?.data ?? []).map((team) => team.id);
  if (
    roles.length > 0 &&
    !orThrowHttpError(await hasTenantPermission(context, { permission: "platform.manage_access" }))
  ) {
    throw toHttpError(permissionNotHeldError("Creating a user with roles needs platform.manage_access."));
  }
  if (
    teams.length > 0 &&
    !orThrowHttpError(await hasTenantPermission(context, { permission: "platform.manage_teams" }))
  ) {
    throw toHttpError(permissionNotHeldError("Creating a user in teams needs platform.manage_teams."));
  }
  const creation = await withTenantTransaction(context, {
    tenantId: tenant.id,
    work: async (transaction): Promise<UserCreation> => {
      const externalId = attributes.externalId;
      if (typeof externalId === "string" && (await findUserByExternalId(transaction, { externalId }))) {
        return { kind: "external_id_taken" };
      }
      const existing = new Set(await findTeamIds(transaction, { teamIds: teams }));
      const unknown = teams.findIndex((id) => !existing.has(id));
      if (unknown !== -1) return { kind: "unknown_team", index: unknown };
      const user = await insertUser(transaction, {
        ...attributes,
        id: createUuidV7(),
        email: attributes.email.toLowerCase(),
      });
      if (user === undefined) return { kind: "already_member" };
      await enqueueRelationshipWrite(transaction, {
        updates: toNewUserRelationships(user).filter(
          (update) => user.status === "active" || update.relationship.relation !== "member",
        ),
      });
      await emitEvent(transaction, {
        type: "platform.user.created",
        actor: principalActorOf(context),
        data: { userId: user.id },
      });
      const subject = { type: "user" as const, id: user.id };
      if (roles.length > 0) {
        await input.access.giveAssignments(context, {
          transaction,
          subject,
          kind: "role",
          entries: roles,
          pointer: "/data/relationships/roles/data",
        });
      }
      await joinTeams(context, {
        transaction,
        userId: user.id,
        teamIds: teams,
        actor: principalActorOf(context),
      });
      await reserveQueuedRelationships(transaction);
      return { kind: "created", user };
    },
  });
  if (creation.kind !== "created") throw userCreationError(creation);
  await applyQueuedRelationships(context, { tenantId: tenant.id });
  if (input.document.meta?.sendWelcomeEmail !== false) {
    await sendWelcomeMail(context, {
      to: creation.user.email,
      organizationName: tenant.name,
      host: context.url.host,
    }).catch((error: unknown) => {
      context.logger.error("welcome mail failed", {
        userId: creation.user.id,
        error,
      });
    });
  }
  return creation.user;
}
