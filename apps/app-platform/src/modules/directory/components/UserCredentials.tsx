import type { JSX } from "react";
import { useCollection } from "../../../hooks/useCollection.ts";
import type { IMfaFactorAttributes } from "../interfaces/IMfaFactorAttributes.ts";
import type { IUserCredentialsProps } from "../interfaces/IUserCredentialsProps.ts";
import type { IUserSessionAttributes } from "../interfaces/IUserSessionAttributes.ts";
import { UserMfaFactorsSection } from "./UserMfaFactorsSection.tsx";
import { UserSessionsSection } from "./UserSessionsSection.tsx";
import { useCredentialAction } from "../hooks/useCredentialAction.ts";
import { userApiPathOf } from "../hooks/userApiPathOf.ts";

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
  const base = userApiPathOf(props.userId);
  const factors = useCollection<IMfaFactorAttributes>(["users", props.userId, "mfa"], `${base}/mfa`);
  const sessions = useCollection<IUserSessionAttributes>(
    ["users", props.userId, "sessions"],
    `${base}/sessions?sort=-lastActiveAt`,
  );
  const act = useCredentialAction(props.userId);
  return (
    <>
      <UserMfaFactorsSection {...props} query={factors} act={act} />
      <UserSessionsSection {...props} query={sessions} act={act} />
    </>
  );
}
