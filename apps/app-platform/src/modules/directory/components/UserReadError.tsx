import { Alert, Button, EmptyState, Page } from "@fundusstack/ui";
import { Link } from "@tanstack/react-router";
import { UserX } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import { isHidden } from "../../../services/isHidden.ts";
import type { IUserReadErrorProps } from "../interfaces/IUserReadErrorProps.ts";

/**
 * A user's page when the user could not be read: not found for a user the
 * platform does not show, else why.
 *
 * @param props Why the user could not be read.
 * @returns The page.
 */
export function UserReadError({ error }: IUserReadErrorProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <Page>
      <h1 className="sr-only">{i18n.t("user.notFoundTitle")}</h1>
      {isHidden(error) ? (
        <EmptyState
          icon={<UserX />}
          title={i18n.t("user.notFoundTitle")}
          description={i18n.t("user.notFound")}
          actions={
            <Button asChild>
              <Link to="/organization/users">{i18n.t("user.backToUsers")}</Link>
            </Button>
          }
        />
      ) : (
        <Alert tone="danger">{errorText(i18n, error)}</Alert>
      )}
    </Page>
  );
}
