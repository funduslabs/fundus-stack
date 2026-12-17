import { EmptyState, Page, PageHeader } from "@fundusstack/ui";
import { Users } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";

/**
 * The users page for a viewer the platform shows no users to.
 *
 * @returns The page.
 */
export function UsersHidden(): JSX.Element {
  const { i18n } = useHost();
  return (
    <Page>
      <PageHeader title={i18n.t("users.title")} />
      <EmptyState icon={<Users />} title={i18n.t("users.hiddenTitle")} description={i18n.t("users.hidden")} />
    </Page>
  );
}
