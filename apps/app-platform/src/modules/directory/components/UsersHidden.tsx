import { EmptyState, Page, PageHeader } from "@fundusstack/module-sdk/components";
import { Users } from "lucide-react";
import type { JSX } from "react";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * The users page for a viewer the platform shows no users to.
 *
 * @returns The page.
 */
export function UsersHidden(): JSX.Element {
  const t = useDirectoryText();
  return (
    <Page>
      <PageHeader title={t.fixed("usersTitle")} />
      <EmptyState icon={<Users />} title={t.fixed("usersHiddenTitle")} description={t.fixed("usersHidden")} />
    </Page>
  );
}
