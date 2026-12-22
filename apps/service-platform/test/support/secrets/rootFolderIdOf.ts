import { callAsClient } from "../http/callAsClient.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import type { SecretStoreAccess } from "../interfaces/SecretStoreAccess.ts";
import { folderKeyOf } from "./folderKeyOf.ts";
import { requirePrincipal } from "../requirePrincipal.ts";
import { requireTenant } from "../requireTenant.ts";

/** Reads the id of a tenant's root folder as a principal who may see it, and remembers it (`folderKeyOf`). */
export async function rootFolderIdOf(world: PlatformWorld, input: SecretStoreAccess): Promise<string> {
  const listed = (await callAsClient({
    environment: world.environment,
    client: requirePrincipal(world, input.principal).client,
    method: "GET",
    host: requireTenant(world, input.tenant).host,
    path: "/api/platform/v1/secret-folders?filter[path]=/",
    expectedStatus: 200,
  })) as { readonly data: readonly { readonly id: string }[] };
  const root = listed.data[0];
  if (root === undefined) throw new Error(`"${input.principal}" sees no root folder.`);
  world.values.set(folderKeyOf("/"), root.id);
  return root.id;
}
