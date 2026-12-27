import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Page,
  PageHeader,
} from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import type { JSX } from "react";
import { WEBHOOKS_PATH } from "../../../constants/WEBHOOKS_PATH.ts";
import { useWebhooksText } from "../hooks/useWebhooksText.ts";
import type { IWebhookShellProps } from "../interfaces/IWebhookShellProps.ts";

/**
 * The page of one webhook subscription, with the breadcrumb and the way
 * back to the list.
 *
 * @param props The breadcrumb's last entry, the heading, the actions and the content.
 * @returns The page.
 */
export function WebhookShell(props: IWebhookShellProps): JSX.Element {
  const t = useWebhooksText();
  const back = t("detailBack");
  const breadcrumb = (
    <Breadcrumb aria-label={back}>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link to={WEBHOOKS_PATH}>{back}</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>{props.current}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
  return (
    <Page aria-busy={props.isBusy}>
      <PageHeader
        breadcrumb={breadcrumb}
        back={{ label: back, link: <Link to={WEBHOOKS_PATH} /> }}
        title={props.title}
        description={props.description}
        actions={props.actions}
      />
      {props.children}
    </Page>
  );
}
