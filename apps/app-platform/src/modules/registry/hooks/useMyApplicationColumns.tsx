import type { IDataTableColumn } from "@fundusstack/module-sdk/components";
import type { UseMutationResult } from "@tanstack/react-query";
import type { IAuthorizedApplication } from "../interfaces/IAuthorizedApplication.ts";
import { MyApplicationAccess } from "../components/MyApplicationAccess.tsx";
import { MyApplicationDate } from "../components/MyApplicationDate.tsx";
import { MyApplicationName } from "../components/MyApplicationName.tsx";
import { RevokeApplicationButton } from "../components/RevokeApplicationButton.tsx";
import { useRegistryText } from "./useRegistryText.ts";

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
  const t = useRegistryText();
  return [
    {
      id: "name",
      header: t("myApplicationsApplication"),
      cell: ({ attributes }) => <MyApplicationName attributes={attributes} />,
    },
    {
      id: "access",
      header: t("myApplicationsAccess"),
      cell: ({ attributes }) => <MyApplicationAccess attributes={attributes} />,
    },
    {
      id: "authorizedAt",
      header: t("myApplicationsAuthorizedAt"),
      cell: ({ attributes }) => <MyApplicationDate timestamp={attributes.authorizedAt} />,
    },
    {
      id: "lastUsedAt",
      header: t("myApplicationsLastUsedAt"),
      cell: ({ attributes }) => <MyApplicationDate timestamp={attributes.lastUsedAt} />,
    },
    {
      id: "actions",
      header: <span className="sr-only">{t("myApplicationsActions")}</span>,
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
