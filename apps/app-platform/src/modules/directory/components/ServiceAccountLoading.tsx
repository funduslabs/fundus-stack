import { Page, PageHeader, Skeleton } from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import type { JSX } from "react";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { ServiceAccountSectionsSkeleton } from "./ServiceAccountSectionsSkeleton.tsx";

/**
 * The page of a service account while the account is read.
 *
 * @returns The page with placeholders for the name, the description and the sections.
 */
export function ServiceAccountLoading(): JSX.Element {
  const t = useDirectoryText();
  return (
    <Page aria-busy>
      <PageHeader
        back={{ label: t("serviceAccountsTitle"), link: <Link to="/organization/service-accounts" /> }}
        title={<Skeleton className="h-8 w-56" />}
      >
        <Skeleton className="-mt-1.5 h-4 w-80 max-w-full" />
      </PageHeader>
      <ServiceAccountSectionsSkeleton />
    </Page>
  );
}
