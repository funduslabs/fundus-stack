import { Alert, DescriptionList, PageSection, Skeleton } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { errorText } from "../../../services/errorText.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { useAccount } from "../hooks/useAccount.ts";
import { useIdentityText } from "../hooks/useIdentityText.ts";

/**
 * The user's name and email address, which administrators or the identity
 * provider maintain.
 *
 * @returns The section with the account.
 */
export function AccountSection(): JSX.Element {
  const t = useIdentityText();
  const { i18n } = useHost();
  const account = useAccount();
  const description =
    account.data?.isManaged === true ? t.fixed("accountManaged") : t.fixed("accountDescription");
  if (account.isError) {
    return (
      <PageSection title={t.fixed("accountTitle")}>
        <Alert tone="danger">{errorText(i18n, account.error)}</Alert>
      </PageSection>
    );
  }
  return (
    <PageSection title={t.fixed("accountTitle")} description={description}>
      <DescriptionList
        items={[
          {
            term: t.fixed("displayName"),
            details: account.data?.displayName ?? <Skeleton className="h-5 w-40" />,
          },
          { term: t.fixed("email"), details: account.data?.email ?? <Skeleton className="h-5 w-56" /> },
        ]}
      />
    </PageSection>
  );
}
