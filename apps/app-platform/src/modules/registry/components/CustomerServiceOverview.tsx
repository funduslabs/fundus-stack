import { Code, DescriptionList, PageSection } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { formatDateTime } from "../../../services/formatDateTime.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { ICustomerServiceProps } from "../interfaces/ICustomerServiceProps.ts";
import { CustomerServiceStatusBadge } from "./CustomerServiceStatusBadge.tsx";

/**
 * The slug of a customer service, its address in the gateway, its status
 * and when it was registered and changed.
 *
 * @param props The service.
 * @returns The section.
 */
export function CustomerServiceOverview({ service }: ICustomerServiceProps): JSX.Element {
  const t = useRegistryText();
  const { language } = useHost().i18n;
  return (
    <PageSection title={t("overviewTitle")}>
      <DescriptionList
        items={[
          { term: t("columnSlug"), details: <Code>{service.slug}</Code> },
          { term: t("gatewayAddress"), details: <Code>{`/api/${service.slug ?? ""}`}</Code> },
          { term: t("columnStatus"), details: <CustomerServiceStatusBadge status={service.status} /> },
          { term: t("registeredAt"), details: formatDateTime(language, service.createdAt) },
          { term: t("changedAt"), details: formatDateTime(language, service.updatedAt) },
        ]}
      />
    </PageSection>
  );
}
