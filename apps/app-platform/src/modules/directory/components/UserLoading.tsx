import { Page, PageHeader, Skeleton } from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import type { JSX } from "react";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { UserSectionsSkeleton } from "./UserSectionsSkeleton.tsx";

/**
 * A user's page while the user is read.
 *
 * @returns The page with placeholders for the name, the email address and the sections.
 */
export function UserLoading(): JSX.Element {
  const t = useDirectoryText();
  return (
    <Page aria-busy>
      <PageHeader
        back={{ label: t("usersTitle"), link: <Link to="/organization/users" /> }}
        title={<Skeleton className="h-8 w-56" />}
      >
        <Skeleton className="-mt-1.5 h-4 w-64 max-w-full" />
      </PageHeader>
      <UserSectionsSkeleton />
    </Page>
  );
}
