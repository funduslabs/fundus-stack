import { Alert } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHolds } from "../../../hooks/useHolds.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { describeWriteError } from "../../../services/describeWriteError.ts";
import type { IInviteUserFormProps } from "../interfaces/IInviteUserFormProps.ts";
import { isInvitedAccessRefusal } from "../services/isInvitedAccessRefusal.ts";
import { InviteUserRolesField } from "./InviteUserRolesField.tsx";
import { InviteUserTeamsField } from "./InviteUserTeamsField.tsx";

/**
 * What an invited person gets when they accept: the teams for holders of
 * `platform.manage_teams`, the roles for holders of
 * `platform.manage_access`, and the platform's refusal of them.
 *
 * @param props The dialog's state and the invitation.
 * @returns The fields the viewer may fill in.
 */
export function InviteUserAccessFields({ form }: IInviteUserFormProps): JSX.Element {
  const { i18n } = useHost();
  const canManageTeams = useHolds(PLATFORM_PERMISSIONS.manageTeams);
  const canManageAccess = useHolds(PLATFORM_PERMISSIONS.manageAccess);
  const { error } = form.invite;
  return (
    <>
      {canManageTeams && <InviteUserTeamsField form={form} />}
      {canManageAccess && <InviteUserRolesField form={form} />}
      {isInvitedAccessRefusal(error) && (
        <Alert tone="danger" role="alert">
          {describeWriteError(i18n, error)}
        </Alert>
      )}
    </>
  );
}
