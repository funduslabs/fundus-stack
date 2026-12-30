import { Highlight, Link as UiLink, TableCellText } from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import type { JSX } from "react";
import type { IServiceAccountNameProps } from "../interfaces/IServiceAccountNameProps.ts";

/**
 * A service account's name as a link to it, above its description.
 *
 * @param props The account and the searched text.
 * @returns The cell's content.
 */
export function ServiceAccountName({ serviceAccount, search }: IServiceAccountNameProps): JSX.Element {
  return (
    <TableCellText
      title={
        <UiLink asChild>
          <Link to={`/organization/service-accounts/${serviceAccount.id}`}>
            <Highlight text={serviceAccount.name ?? serviceAccount.id} search={search} />
          </Link>
        </UiLink>
      }
      description={serviceAccount.description}
    />
  );
}
