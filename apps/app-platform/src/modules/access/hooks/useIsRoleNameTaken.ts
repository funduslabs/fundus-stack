import { useAllRoles } from "./useAllRoles.ts";

/**
 * Whether another role already has a name, in upper or lower case. The
 * platform decides in the end: until the roles are read, no name counts as taken.
 *
 * @param name The name as typed.
 * @param currentName The name the role has already, which it may keep; `undefined` for a new role.
 * @returns Whether the name is taken.
 */
export function useIsRoleNameTaken(name: string, currentName: string | undefined): boolean {
  const roles = useAllRoles();
  const wanted = name.trim();
  if (wanted === currentName) return false;
  return (
    roles.data?.some(
      (role) => role.name !== currentName && role.name?.toLowerCase() === wanted.toLowerCase(),
    ) ?? false
  );
}
