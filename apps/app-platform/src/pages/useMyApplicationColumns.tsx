import type { IDataTableColumn } from "@fundusstack/ui";
import type { UseMutationResult } from "@tanstack/react-query";
import { useHost } from "../hooks/useHost.ts";
import type { IAuthorizedApplication } from "./IAuthorizedApplication.ts";
import { MyApplicationAccess } from "./MyApplicationAccess.tsx";
import { MyApplicationDate } from "./MyApplicationDate.tsx";
import { MyApplicationName } from "./MyApplicationName.tsx";
import { RevokeApplicationButton } from "./RevokeApplicationButton.tsx";

/**
 * The columns of the user's applications: name, access, when allowed and
 * last used, and the button that revokes.
 *
 * @param revoke The revocation of an application.
 * @returns The columns.
 */
export function useMyApplicationColumns(
  revoke: UseMutationResult<Response, Error, IAuthorizedApplication>,
): IDataTableColumn<IAuthorizedApplication>[] {
  const { i18n } = useHost();
  return [
    {
      id: "name",
      header: i18n.t("myApplications.application"),
      cell: ({ attributes }) => <MyApplicationName attributes={attributes} />,
    },
    {
      id: "access",
      header: i18n.t("myApplications.access"),
      cell: ({ attributes }) => <MyApplicationAccess attributes={attributes} />,
    },
    {
      id: "authorizedAt",
      header: i18n.t("myApplications.authorizedAt"),
      cell: ({ attributes }) => <MyApplicationDate timestamp={attributes.authorizedAt} />,
    },
    {
      id: "lastUsedAt",
      header: i18n.t("myApplications.lastUsedAt"),
      cell: ({ attributes }) => <MyApplicationDate timestamp={attributes.lastUsedAt} />,
    },
    {
      id: "actions",
      header: <span className="sr-only">{i18n.t("myApplications.actions")}</span>,
      align: "end",
      cell: (application) => (
        <RevokeApplicationButton
          name={application.attributes.name}
          isPending={revoke.isPending && revoke.variables?.id === application.id}
          onConfirm={() => revoke.mutate(application)}
        />
      ),
    },
  ];
}
