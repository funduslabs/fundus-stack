import { Page, PageBackBar, Skeleton } from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import type { JSX } from "react";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * A user's page while the user is read.
 *
 * @returns The page.
 */
export function UserLoading(): JSX.Element {
  const t = useDirectoryText();
  return (
    <Page>
      <PageBackBar label={t("usersTitle")} link={<Link to="/organization/users" />} />
      <Skeleton className="h-8 w-64" />
      <Skeleton className="mt-6 h-40 w-full" />
    </Page>
  );
}
