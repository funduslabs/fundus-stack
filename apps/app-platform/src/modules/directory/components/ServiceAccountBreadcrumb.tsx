import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@fundusstack/ui";
import { Link } from "@tanstack/react-router";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IServiceAccountNameProps } from "../interfaces/IServiceAccountNameProps.ts";

/**
 * The way from the service accounts to one of them.
 *
 * @param props The account's name.
 * @returns The breadcrumb.
 */
export function ServiceAccountBreadcrumb({ name }: IServiceAccountNameProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link to="/organization/service-accounts">{i18n.t("serviceAccounts.title")}</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>{name}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
