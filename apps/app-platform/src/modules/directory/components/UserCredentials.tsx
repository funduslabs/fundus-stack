import type { JSX } from "react";
import { useCredentialAction } from "../hooks/useCredentialAction.ts";
import { useUserMfaFactors } from "../hooks/useUserMfaFactors.ts";
import { useUserSessions } from "../hooks/useUserSessions.ts";
import type { IUserCredentialsProps } from "../interfaces/IUserCredentialsProps.ts";
import { UserMfaFactorsSection } from "./UserMfaFactorsSection.tsx";
import { UserSessionsSection } from "./UserSessionsSection.tsx";

/**
 * A user's authenticator apps and browser sessions, shown to the user and
 * to admins (`user#view_credentials`); a section the platform does not
 * answer for is left out. Admins reset an authenticator app for a user who
 * lost the device and end sessions; the user ends their own.
 *
 * @param props The user and what the viewer may do.
 * @returns The two sections.
 */
export function UserCredentials(props: IUserCredentialsProps): JSX.Element {
  const factors = useUserMfaFactors(props.userId);
  const sessions = useUserSessions(props.userId);
  const act = useCredentialAction(props.userId);
  return (
    <>
      <UserMfaFactorsSection {...props} query={factors} act={act} />
      <UserSessionsSection {...props} query={sessions} act={act} />
    </>
  );
}
