import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@fundusstack/module-sdk/components";
import { Link as RouterLink } from "@tanstack/react-router";
import type { JSX } from "react";
import type { IAccessBreadcrumbProps } from "../interfaces/IAccessBreadcrumbProps.ts";

/**
 * The way from the roles or the permissions to one of them.
 *
 * @param props The list's path and title, and the name of the role or permission.
 * @returns The breadcrumb.
 */
export function AccessBreadcrumb({ to, title, name }: IAccessBreadcrumbProps): JSX.Element {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <RouterLink to={to}>{title}</RouterLink>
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
