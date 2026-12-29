import type { IDataTableColumn } from "@fundusstack/module-sdk/components";
import type { IAuthorizedApplication } from "../interfaces/IAuthorizedApplication.ts";
import { MyApplicationAccess } from "../components/MyApplicationAccess.tsx";
import { MyApplicationDate } from "../components/MyApplicationDate.tsx";
import { MyApplicationName } from "../components/MyApplicationName.tsx";
import { useRegistryText } from "./useRegistryText.ts";

/**
 * The columns of the user's applications: name, access, when allowed and
 * last used.
 *
 * @returns The columns.
 */
export function useMyApplicationColumns(): IDataTableColumn<IAuthorizedApplication>[] {
  const t = useRegistryText();
  return [
    {
      id: "name",
      header: t.fixed("myApplicationsApplication"),
      cell: ({ attributes }) => <MyApplicationName attributes={attributes} />,
    },
    {
      id: "access",
      header: t.fixed("myApplicationsAccess"),
      cell: ({ attributes }) => <MyApplicationAccess attributes={attributes} />,
    },
    {
      id: "authorizedAt",
      header: t.fixed("myApplicationsAuthorizedAt"),
      cell: ({ attributes }) => <MyApplicationDate timestamp={attributes.authorizedAt} />,
    },
    {
      id: "lastUsedAt",
      header: t.fixed("myApplicationsLastUsedAt"),
      cell: ({ attributes }) => <MyApplicationDate timestamp={attributes.lastUsedAt} />,
    },
  ];
}
