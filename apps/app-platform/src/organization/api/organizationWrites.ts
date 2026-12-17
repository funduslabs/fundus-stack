/**
 * @file The changes the organisation screens make through the platform API
 * (ADR 0010, ADR G-0012 §6.6). The SDK reads only, so the host writes
 * itself; each function takes the host's `fetch` and one input.
 */
import type { PlatformFetch } from "@fundusstack/module-sdk";
import type { IPrincipalReference } from "../../interfaces/IPrincipalReference.ts";
import { segment } from "../../services/segment.ts";
import { sendJsonApi } from "../../services/sendJsonApi.ts";

/** A resource read before, to change it with `If-Match`. */
interface ResourceVersion {
  readonly id: string;
  readonly etag: string | undefined;
}

/** Name and description of a team or role as the forms edit them. */
interface NamedInput {
  readonly name: string;
  readonly description: string;
}

/** What every create sends besides the resource. */
interface CreateInput {
  /** Kept for retries of the same submission (`useIdempotencyKey`). */
  readonly idempotencyKey: string;
}

/** Creates a team, below `parentId` when given; returns its id. */
export async function createTeam(
  fetch: PlatformFetch,
  input: NamedInput & CreateInput & { readonly parentId?: string },
): Promise<string> {
  const answer = await sendJsonApi<{ data: { id: string } }>(fetch, {
    method: "POST",
    path: "/teams",
    idempotencyKey: input.idempotencyKey,
    body: {
      data: {
        type: "teams",
        attributes: { name: input.name, description: input.description },
        ...(input.parentId === undefined
          ? {}
          : { relationships: { parent: { data: { type: "teams", id: input.parentId } } } }),
      },
    },
  });
  return requireCreatedId(answer.document);
}

/** Renames a team and changes its description. */
export async function updateTeam(fetch: PlatformFetch, input: ResourceVersion & NamedInput): Promise<void> {
  await sendJsonApi(fetch, {
    method: "PATCH",
    path: `/teams/${segment(input.id)}`,
    ...ifMatch(input),
    body: {
      data: { type: "teams", id: input.id, attributes: { name: input.name, description: input.description } },
    },
  });
}

/** Deletes a team; the API refuses one that still has subteams. */
export async function deleteTeam(fetch: PlatformFetch, input: ResourceVersion): Promise<void> {
  await sendJsonApi(fetch, { method: "DELETE", path: `/teams/${segment(input.id)}`, ...ifMatch(input) });
}

/** Users and service accounts added to or removed from a team. */
interface TeamMembersInput {
  readonly teamId: string;
  readonly members: readonly IPrincipalReference[];
}

/** Adds users and service accounts to a team. */
export async function addTeamMembers(fetch: PlatformFetch, input: TeamMembersInput): Promise<void> {
  await sendJsonApi(fetch, {
    method: "POST",
    path: `/teams/${segment(input.teamId)}/relationships/members`,
    body: { data: input.members.map(({ type, id }) => ({ type, id })) },
  });
}

/** Removes users and service accounts from a team. */
export async function removeTeamMembers(fetch: PlatformFetch, input: TeamMembersInput): Promise<void> {
  await sendJsonApi(fetch, {
    method: "DELETE",
    path: `/teams/${segment(input.teamId)}/relationships/members`,
    body: { data: input.members.map(({ type, id }) => ({ type, id })) },
  });
}

/** Roles or permissions given to, or taken from, a user, team or service account. */
export interface AccessInput {
  readonly subject: IPrincipalReference;
  readonly kind: "roles" | "permissions";
  readonly ids: readonly string[];
  /** Teams only: the assignment also reaches the members of every subteam. */
  readonly includeSubteams?: boolean;
}

/** Gives roles or permissions; the API refuses what the caller does not hold (no escalation). */
export async function assignAccess(fetch: PlatformFetch, input: AccessInput): Promise<void> {
  const meta =
    input.subject.type === "teams" ? { meta: { includeSubteams: input.includeSubteams === true } } : {};
  await sendJsonApi(fetch, {
    method: "POST",
    path: accessPath(input),
    body: { data: input.ids.map((id) => ({ type: input.kind, id, ...meta })) },
  });
}

/** Takes roles or permissions back. */
export async function unassignAccess(fetch: PlatformFetch, input: AccessInput): Promise<void> {
  await sendJsonApi(fetch, {
    method: "DELETE",
    path: accessPath(input),
    body: { data: input.ids.map((id) => ({ type: input.kind, id })) },
  });
}

/**
 * The roles or permissions a subject holds directly, read from its own
 * relationship (`GET …/relationships/<kind>`, not paginated).
 */
export async function directAccessIds(
  fetch: PlatformFetch,
  input: Pick<AccessInput, "subject" | "kind">,
): Promise<Set<string>> {
  const answer = await sendJsonApi<{ data: readonly { id: string }[] }>(fetch, {
    method: "GET",
    path: accessPath(input),
  });
  return new Set((answer.document?.data ?? []).map((entry) => entry.id));
}

/** The relationship of a subject's roles or permissions. */
export function accessPath(input: Pick<AccessInput, "subject" | "kind">): string {
  return `/${input.subject.type}/${segment(input.subject.id)}/relationships/${input.kind}`;
}

/** What a role is called and which permissions it confers. */
interface RoleInput extends NamedInput {
  readonly permissionIds: readonly string[];
}

/** Creates a custom role; returns its id. */
export async function createRole(fetch: PlatformFetch, input: RoleInput & CreateInput): Promise<string> {
  const answer = await sendJsonApi<{ data: { id: string } }>(fetch, {
    method: "POST",
    path: "/roles",
    idempotencyKey: input.idempotencyKey,
    body: {
      data: {
        type: "roles",
        attributes: { name: input.name, description: input.description },
        relationships: { permissions: { data: permissionLinkage(input.permissionIds) } },
      },
    },
  });
  return requireCreatedId(answer.document);
}

/**
 * Changes a role: its name and description (custom roles only), its
 * permissions (the whole set), or both.
 */
export async function updateRole(
  fetch: PlatformFetch,
  input: ResourceVersion & Partial<NamedInput> & { readonly permissionIds?: readonly string[] },
): Promise<void> {
  const attributes = {
    ...(input.name === undefined ? {} : { name: input.name }),
    ...(input.description === undefined ? {} : { description: input.description }),
  };
  await sendJsonApi(fetch, {
    method: "PATCH",
    path: `/roles/${segment(input.id)}`,
    ...ifMatch(input),
    body: {
      data: {
        type: "roles",
        id: input.id,
        ...(Object.keys(attributes).length === 0 ? {} : { attributes }),
        ...(input.permissionIds === undefined
          ? {}
          : { relationships: { permissions: { data: permissionLinkage(input.permissionIds) } } }),
      },
    },
  });
}

/** Deletes a custom role. */
export async function deleteRole(fetch: PlatformFetch, input: ResourceVersion): Promise<void> {
  await sendJsonApi(fetch, { method: "DELETE", path: `/roles/${segment(input.id)}`, ...ifMatch(input) });
}

/** `If-Match` with the version read, when the platform gave one. */
function ifMatch(input: ResourceVersion): { ifMatch?: string } {
  return input.etag === undefined ? {} : { ifMatch: input.etag };
}

/** The linkage of permissions by id. */
function permissionLinkage(ids: readonly string[]) {
  return ids.map((id) => ({ type: "permissions", id }));
}

/** The id of a created resource. */
function requireCreatedId(document: { data: { id: string } } | undefined): string {
  const id = document?.data.id;
  if (id === undefined) throw new Error("The platform created the resource but returned no id.");
  return id;
}
