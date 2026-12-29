import { Alert, Button, Card } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import type { IUserListProps } from "../interfaces/IUserListProps.ts";
import { UsersDataTable } from "./UsersDataTable.tsx";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * The users in a card, with why they could not be read and a button for
 * the next page.
 *
 * @param props The list to show.
 * @returns The card.
 */
export function UsersTable({ list }: IUserListProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const { users, rows } = list;
  function handleMore(): void {
    void users.fetchNextPage();
  }
  return (
    <Card>
      {users.isError && rows.length === 0 ? (
        <Alert tone="danger" className="m-5">
          {errorText(i18n, users.error)}
        </Alert>
      ) : (
        <UsersDataTable list={list} />
      )}
      {users.isFetchNextPageError && (
        <Alert tone="danger" className="m-5">
          {errorText(i18n, users.error)}
        </Alert>
      )}
      {users.hasNextPage && (
        <div className="flex justify-center border-t border-border-subtle px-5 py-3">
          <Button size="sm" variant="ghost" disabled={users.isFetchingNextPage} onClick={handleMore}>
            {t.fixed("usersMore")}
          </Button>
        </div>
      )}
    </Card>
  );
}
