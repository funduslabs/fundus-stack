import { Alert, Button, PageSection } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import { isHidden } from "../../../services/isHidden.ts";
import { CredentialContent } from "./CredentialContent.tsx";
import type { ICredentialSectionProps } from "../interfaces/ICredentialSectionProps.ts";

/**
 * A table of one kind of credential of a user, page by page.
 *
 * @param props The credentials and how to show them.
 * @returns The section, or nothing when the platform does not show the credentials to the viewer.
 */
export function CredentialSection<TAttributes>(
  props: ICredentialSectionProps<TAttributes>,
): JSX.Element | null {
  const { i18n } = useHost();
  const { query } = props;
  const items = query.data?.pages.flatMap((page) => page.data) ?? [];
  if (query.isError && items.length === 0 && isHidden(query.error)) return null;
  function handleMore(): void {
    void query.fetchNextPage();
  }
  return (
    <PageSection
      title={props.title}
      description={props.description}
      actions={items.length > 0 ? props.actions : undefined}
    >
      <CredentialContent {...props} items={items} />
      {query.isFetchNextPageError && (
        <Alert tone="danger" className="mt-3">
          {errorText(i18n, query.error)}
        </Alert>
      )}
      {query.hasNextPage && (
        <Button
          size="sm"
          variant="ghost"
          className="mt-3"
          disabled={query.isFetchingNextPage}
          onClick={handleMore}
        >
          {i18n.fixed("common.more")}
        </Button>
      )}
    </PageSection>
  );
}
