import { PrincipalLink } from "../../../components/PrincipalLink.tsx";
import { usePrincipalNames } from "../../../hooks/usePrincipalNames.ts";
import type { IFolderGrant } from "../interfaces/IFolderGrant.ts";
import type { IFolderGrantItem } from "../interfaces/IFolderGrantItem.ts";

/**
 * The rights on a folder by the names of those who have them, each a link to
 * its page. A right given on a folder above can be taken away only there.
 *
 * @param grants The rights.
 * @param path The path of the folder.
 * @returns The items of the editor.
 */
export function useFolderGrantItems(
  grants: readonly IFolderGrant[],
  path: string | undefined,
): readonly IFolderGrantItem[] {
  const names = usePrincipalNames(grants.map(({ principal }) => principal));
  return grants.map((grant) => {
    const label = names.get(grant.principal.id) ?? grant.principal.id;
    return {
      id: grant.id,
      label,
      link: <PrincipalLink principal={grant.principal} name={label} />,
      canRemove: grant.path === path,
      grant,
    };
  });
}
