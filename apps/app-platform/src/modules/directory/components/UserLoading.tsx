import { Page, Skeleton } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IUserNameProps } from "../interfaces/IUserNameProps.ts";
import { UserBreadcrumb } from "./UserBreadcrumb.tsx";

/**
 * A user's page while the user is read.
 *
 * @param props The id, which stands in for the name.
 * @returns The page.
 */
export function UserLoading({ name }: IUserNameProps): JSX.Element {
  return (
    <Page>
      <UserBreadcrumb name={name} />
      <Skeleton className="mt-4 h-8 w-64" />
      <Skeleton className="mt-6 h-40 w-full" />
    </Page>
  );
}
