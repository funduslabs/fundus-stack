import type { JSX } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../../components/components/Breadcrumb.tsx";
import { PAGE_TITLES } from "../constants/PAGE_TITLES.ts";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import type { IConsoleBreadcrumbProps } from "../interfaces/IConsoleBreadcrumbProps.ts";

/**
 * The breadcrumb of the example console: the page's title, or the way back to the servers from a server.
 *
 * @param props See {@link IConsoleBreadcrumbProps}.
 * @returns The breadcrumb.
 */
export function ConsoleBreadcrumb({ page, server, onNavigate }: IConsoleBreadcrumbProps): JSX.Element {
  const t = useConsoleText();

  function handleServersClick(): void {
    onNavigate("servers");
  }

  if (page !== "server") {
    return (
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbPage>{t(PAGE_TITLES[page])}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    );
  }
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <button type="button" onClick={handleServersClick}>
              {t("console.console.servers")}
            </button>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>{server.name}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
