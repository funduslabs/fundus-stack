import { limitedSupportRequest, useSupportTarget } from "@fundusstack/module-sdk/host";
import { Page, PageHeader } from "@fundusstack/module-sdk/components";
import { useLocation } from "@tanstack/react-router";
import { type JSX, useMemo } from "react";
import { SupportSkeleton } from "./SupportSkeleton.tsx";
import { useHost } from "../hooks/useHost.ts";
import { searchTextOf } from "../services/searchTextOf.ts";
import { NotFoundPage } from "./NotFoundPage.tsx";
import { SupportContent } from "./SupportContent.tsx";

/**
 * The help as a page of its own, `/support`, for every user. `subject` and
 * `message` of the address are what a request starts with. Without a module
 * that provides the help the address is not found, once every module has
 * arrived or failed: a contact link needs no page.
 *
 * @returns The page.
 */
export function SupportPage(): JSX.Element {
  const { i18n, modules } = useHost();
  const { kind } = useSupportTarget();
  const search = useLocation({ select: (location): Readonly<Record<string, unknown>> => location.search });
  const request = useMemo(
    () =>
      limitedSupportRequest({
        subject: searchTextOf(search["subject"]),
        message: searchTextOf(search["message"]),
      }),
    [search],
  );
  if (kind !== "module") {
    const isLoading = modules.some(({ status }) => status === "loading");
    return isLoading ? <SupportSkeleton /> : <NotFoundPage />;
  }
  return (
    <Page>
      <PageHeader title={i18n.fixed("support.title")} />
      <SupportContent variant="page" request={request} />
    </Page>
  );
}
