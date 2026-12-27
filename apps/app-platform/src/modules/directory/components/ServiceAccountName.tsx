import { Link as UiLink, TableCellText } from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import type { JSX } from "react";
import type { IServiceAccountProps } from "../interfaces/IServiceAccountProps.ts";

/**
 * A service account's name as a link to it, above its description.
 *
 * @param props The account.
 * @returns The cell's content.
 */
export function ServiceAccountName({ serviceAccount }: IServiceAccountProps): JSX.Element {
  return (
    <TableCellText
      title={
        <UiLink asChild>
          <Link to={`/organization/service-accounts/${serviceAccount.id}`}>{serviceAccount.name}</Link>
        </UiLink>
      }
      description={serviceAccount.description}
    />
  );
}
