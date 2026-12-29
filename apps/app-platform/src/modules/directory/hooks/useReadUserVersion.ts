import type { IUser } from "@fundusstack/platform-sdk";
import { useHost } from "../../../hooks/useHost.ts";
import { useReadCurrent } from "../../../hooks/useReadCurrent.ts";
import { readDocument } from "../../../services/readDocument.ts";
import type { IUserVersion } from "../interfaces/IUserVersion.ts";
import { userApiPathOf } from "../services/userApiPathOf.ts";

/**
 * Reads a user of the list with their `ETag` before an action of their menu.
 *
 * @returns The function that reads the user and passes them on.
 */
export function useReadUserVersion(): (user: IUser, onRead: (current: IUserVersion) => void) => void {
  const { fetch } = useHost();
  return useReadCurrent(async ({ id, displayName }: IUser) => {
    const { etag } = await readDocument(fetch, userApiPathOf(id));
    return { id, name: displayName ?? id, etag };
  });
}
