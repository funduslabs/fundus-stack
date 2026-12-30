import { Alert } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import { CredentialTable } from "./CredentialTable.tsx";
import type { ICredentialContentProps } from "../interfaces/ICredentialContentProps.ts";

/**
 * The credentials of one kind, why they could not be read, or that there are none.
 *
 * @param props The query, the credentials read so far and how to show them.
 * @returns The content of the section.
 */
export function CredentialContent<TAttributes>(props: ICredentialContentProps<TAttributes>): JSX.Element {
  const { i18n } = useHost();
  const { query, items } = props;
  if (query.isError && items.length === 0) return <Alert tone="danger">{errorText(i18n, query.error)}</Alert>;
  if (items.length === 0 && !query.isPending) return <p className="text-fg-muted">{props.empty}</p>;
  return (
    <CredentialTable
      title={props.title}
      columns={props.columns}
      skeletons={props.skeletons}
      items={items}
      getCells={props.getCells}
      getRowLabel={props.getRowLabel}
      getRowActions={props.getRowActions}
      isLoading={query.isPending}
    />
  );
}
