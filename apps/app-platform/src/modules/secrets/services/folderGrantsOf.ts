import type { IFolderGrant } from "../interfaces/IFolderGrant.ts";
import type { IFolderGrantResource } from "../interfaces/IFolderGrantResource.ts";
import { principalOf } from "./principalOf.ts";

/**
 * The rights of a list document.
 *
 * @param resources The rights as the platform answers them.
 * @returns The rights whose principal and right the pages know.
 */
export function folderGrantsOf(resources: readonly IFolderGrantResource[]): readonly IFolderGrant[] {
  return resources.flatMap(({ id, attributes, relationships }) => {
    const principal = principalOf(relationships?.principal?.data);
    const { right, path = "/", shouldIncludeSubteams = false } = attributes;
    if (principal === undefined || right === undefined) return [];
    return [{ id, principal, right, path, isIncludingSubteams: shouldIncludeSubteams }];
  });
}
