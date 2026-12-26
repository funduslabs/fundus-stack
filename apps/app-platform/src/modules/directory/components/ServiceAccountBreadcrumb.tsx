import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import type { JSX } from "react";
import type { IServiceAccountNameProps } from "../interfaces/IServiceAccountNameProps.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * The way from the service accounts to one of them.
 *
 * @param props The account's name.
 * @returns The breadcrumb.
 */
export function ServiceAccountBreadcrumb({ name }: IServiceAccountNameProps): JSX.Element {
  const t = useDirectoryText();
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link to="/organization/service-accounts">{t("serviceAccountsTitle")}</Link>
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
