import { Alert, Button, EmptyState, Page } from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import { UserX } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import { isHidden } from "../../../services/isHidden.ts";
import type { IUserReadErrorProps } from "../interfaces/IUserReadErrorProps.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * A user's page when the user could not be read: not found for a user the
 * platform does not show, else why.
 *
 * @param props Why the user could not be read.
 * @returns The page.
 */
export function UserReadError({ error }: IUserReadErrorProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  return (
    <Page>
      <h1 className="sr-only">{t.fixed("userNotFoundTitle")}</h1>
      {isHidden(error) ? (
        <EmptyState
          icon={<UserX />}
          title={t.fixed("userNotFoundTitle")}
          description={t.fixed("userNotFound")}
          actions={
            <Button asChild>
              <Link to="/organization/users">{t.fixed("userBackToUsers")}</Link>
            </Button>
          }
        />
      ) : (
        <Alert tone="danger">{errorText(i18n, error)}</Alert>
      )}
    </Page>
  );
}
