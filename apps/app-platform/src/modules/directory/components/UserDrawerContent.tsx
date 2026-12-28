import { Skeleton } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { InlineReadError } from "../../../components/InlineReadError.tsx";
import { useUserDocument } from "../hooks/useUserDocument.ts";
import type { IPrincipalDrawerContentProps } from "../interfaces/IPrincipalDrawerContentProps.ts";
import { UserSections } from "./UserSections.tsx";

/**
 * A user in the drawer: what their page shows below its header.
 *
 * @param props The id of the user.
 * @returns The sections, or their loading or read error.
 */
export function UserDrawerContent({ id }: IPrincipalDrawerContentProps): JSX.Element {
  const user = useUserDocument(id);
  // First, so a deleted user does not turn into an error while the drawer closes.
  if (user.data !== undefined) return <UserSections userId={id} document={user.data} />;
  if (user.isError) return <InlineReadError error={user.error} onRetry={() => void user.refetch()} />;
  return <Skeleton className="h-56 w-full" />;
}
