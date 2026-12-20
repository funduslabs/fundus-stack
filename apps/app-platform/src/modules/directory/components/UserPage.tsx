import { useParams } from "@tanstack/react-router";
import type { JSX } from "react";
import { UserDetails } from "./UserDetails.tsx";
import { UserLoading } from "./UserLoading.tsx";
import { UserReadError } from "./UserReadError.tsx";
import { useUserDocument } from "../hooks/useUserDocument.ts";

/**
 * One user of the organisation (`platform.view_directory`): the profile,
 * and with `platform.manage_users` deactivating, reactivating and deleting
 * (GDPR erasure), and marking them as a break-glass account. Below it the user's authenticator apps, sessions and
 * tokens, as far as the platform shows them to the viewer. Writes send the
 * `ETag` of the answer shown, so a change made meanwhile is not overwritten.
 *
 * @returns The page.
 */
export function UserPage(): JSX.Element {
  const { userId = "" } = useParams({ strict: false });
  const user = useUserDocument(userId);
  if (user.isError) return <UserReadError error={user.error} />;
  if (user.isPending) return <UserLoading name={userId} />;
  return <UserDetails userId={userId} document={user.data} />;
}
