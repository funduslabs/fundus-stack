import { RotateCcw } from "lucide-react";
import { useConfirmation } from "../../../hooks/useConfirmation.ts";
import type { IResourceObject } from "../../../interfaces/IResourceObject.ts";
import type { IRowActions } from "../../../interfaces/IRowActions.ts";
import type { IMfaFactorAttributes } from "../interfaces/IMfaFactorAttributes.ts";
import type { IUserCredentialSectionProps } from "../interfaces/IUserCredentialSectionProps.ts";
import { userApiPathOf } from "../services/userApiPathOf.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * The menu of a user's authenticator apps: admins reset one for a user who
 * lost the device, never their own.
 *
 * @param props The user, what the viewer may do and what sends the reset.
 * @returns The menu and the question before the reset.
 */
export function useMfaFactorRowActions({
  userId,
  name,
  canManage,
  isSelf,
  act,
}: IUserCredentialSectionProps<IMfaFactorAttributes>): IRowActions<IResourceObject<IMfaFactorAttributes>> {
  const t = useDirectoryText();
  const { confirmation, ask, close } = useConfirmation();
  const askFor = (id: string): void =>
    ask({
      title: t("credentialsResetTitle", { name }),
      description: t.fixed("credentialsResetDescription"),
      confirm: t.fixed("credentialsReset"),
      isDanger: true,
      run: () =>
        act.mutate({
          method: "POST",
          path: `${userApiPathOf(userId)}/mfa-factors/${id}/reset`,
          done: t("credentialsResetDone", { name }),
        }),
    });
  const getRowActions: IRowActions<IResourceObject<IMfaFactorAttributes>>["getRowActions"] = ({ id }) => [
    {
      id: "reset",
      label: t.fixed("credentialsReset"),
      icon: <RotateCcw aria-hidden="true" />,
      variant: "danger",
      isDisabled: act.isPending,
      onSelect: () => askFor(id),
    },
  ];
  return { getRowActions: canManage && !isSelf ? getRowActions : undefined, confirmation, close };
}
