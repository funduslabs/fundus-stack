import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import type { SecretFolderFixture } from "../interfaces/SecretFolderFixture.ts";
import { folderKeyOf } from "./folderKeyOf.ts";
import { postSecretResource } from "./postSecretResource.ts";
import { rootFolderIdOf } from "./rootFolderIdOf.ts";

/** Creates a folder and those above it that the scenario has not created yet, each remembered (`folderKeyOf`). */
export async function createSecretFolderThroughApi(
  world: PlatformWorld,
  input: SecretFolderFixture,
): Promise<void> {
  let parentId = world.values.get(folderKeyOf("/")) ?? (await rootFolderIdOf(world, input));
  let path = "";
  for (const name of input.path.slice(1).split("/")) {
    path = `${path}/${name}`;
    const known = world.values.get(folderKeyOf(path));
    parentId =
      known ??
      (await postSecretResource(world, {
        ...input,
        path: `/api/platform/v1/secret-folders/${parentId}/secret-folders`,
        data: { type: "secret-folders", attributes: { name } },
      }));
    world.values.set(folderKeyOf(path), parentId);
  }
}
