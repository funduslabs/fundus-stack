import { Alert, Button } from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import type { JSX } from "react";
import { useTenancyText } from "../hooks/useTenancyText.ts";

/**
 * The warning before enforcing single sign-on while no active user is a
 * break-glass account, with the way to the users.
 *
 * @returns The alert.
 */
export function BreakGlassMissingAlert(): JSX.Element {
  const t = useTenancyText();
  return (
    <Alert
      tone="warning"
      title={t.fixed("breakGlassMissingTitle")}
      actions={
        <Button asChild size="sm">
          <Link to="/organization/users">{t.fixed("breakGlassMissingAction")}</Link>
        </Button>
      }
    >
      {t.fixed("breakGlassMissing")}
    </Alert>
  );
}
