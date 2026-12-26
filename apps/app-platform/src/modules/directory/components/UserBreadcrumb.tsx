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
import type { IUserNameProps } from "../interfaces/IUserNameProps.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * The way from the users to a user.
 *
 * @param props The user's name.
 * @returns The breadcrumb.
 */
export function UserBreadcrumb({ name }: IUserNameProps): JSX.Element {
  const t = useDirectoryText();
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link to="/organization/users">{t("usersTitle")}</Link>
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
