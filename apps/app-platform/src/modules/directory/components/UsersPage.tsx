import { Page, PageHeader } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHolds } from "../../../hooks/useHolds.ts";
import { isHidden } from "../../../services/isHidden.ts";
import { InvitationsSection } from "./InvitationsSection.tsx";
import { InviteUserDialog } from "./InviteUserDialog.tsx";
import { MANAGE_USERS } from "../constants/MANAGE_USERS.ts";
import { UsersHidden } from "./UsersHidden.tsx";
import { UsersTable } from "./UsersTable.tsx";
import { UsersToolbar } from "./UsersToolbar.tsx";
import { useUserList } from "../hooks/useUserList.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * The users of the organisation (`platform.view_directory`): search, a
 * status filter, whether they sign in with an authenticator app, sorting on
 * the server and one more page at a time. With `platform.manage_users` also
 * the invite button and the pending invitations. Whatever the API does not
 * answer is not shown.
 *
 * @returns The page.
 */
export function UsersPage(): JSX.Element {
  const t = useDirectoryText();
  const canManage = useHolds(MANAGE_USERS);
  const list = useUserList();
  if (list.users.isError && list.rows.length === 0 && isHidden(list.users.error)) return <UsersHidden />;
  return (
    <Page>
      <PageHeader title={t.fixed("usersTitle")} actions={canManage ? <InviteUserDialog /> : undefined} />
      <UsersToolbar list={list} />
      <UsersTable list={list} />
      {canManage && <InvitationsSection />}
    </Page>
  );
}
