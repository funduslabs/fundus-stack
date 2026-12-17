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
import type { IUserNameProps } from "../interfaces/IUserNameProps.ts";

/**
 * The way from the users to a user.
 *
 * @param props The user's name.
 * @returns The breadcrumb.
 */
export function UserBreadcrumb({ name }: IUserNameProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link to="/organization/users">{i18n.t("users.title")}</Link>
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
