import { callAsClient } from "../http/callAsClient.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import type { RoleReferenceInput } from "../interfaces/RoleReferenceInput.ts";
import { requirePrincipal } from "../requirePrincipal.ts";
import { requireTenant } from "../requireTenant.ts";

/** The built-in roles every organization has. */
const BUILT_IN = new Set(["owner", "admin", "member"]);

/**
 * The id of a role a step names: a role the scenario created
 * (`{<name>.id}`), or a built-in role, read once through
 * `GET /organization/roles?filter[builtIn]=…` and remembered as
 * `{<tenant>.roles.<name>}`.
 */
export async function roleIdThroughApi(world: PlatformWorld, input: RoleReferenceInput): Promise<string> {
  if (!BUILT_IN.has(input.role)) {
    const id = world.values.get(`${input.role}.id`);
    if (id === undefined) throw new Error(`The scenario has no role "${input.role}".`);
    return id;
  }
  const key = `${input.tenant}.roles.${input.role}`;
  const known = world.values.get(key);
  if (known !== undefined) return known;
  const listed = (await callAsClient({
    environment: world.environment,
    client: requirePrincipal(world, input.principal).client,
    method: "GET",
    host: requireTenant(world, input.tenant).host,
    path: `/api/platform/v1/organization/roles?filter[builtIn]=${input.role}`,
    expectedStatus: 200,
  })) as { readonly data: readonly { readonly id: string }[] };
  const id = listed.data[0]?.id;
  if (id === undefined) throw new Error(`"${input.principal}" sees no built-in role ${input.role}.`);
  world.values.set(key, id);
  return id;
}
