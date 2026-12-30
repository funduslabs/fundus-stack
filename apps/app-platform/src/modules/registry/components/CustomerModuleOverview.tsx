import { Code, DescriptionList, PageSection } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { formatDateTime } from "../../../services/formatDateTime.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { ICustomerModuleProps } from "../interfaces/ICustomerModuleProps.ts";
import { customerModuleStateOf } from "../services/customerModuleStateOf.ts";
import { ModuleStateBadge } from "./ModuleStateBadge.tsx";

/**
 * The slug of a customer module, where its pages and its server are, its description, its state on this
 * page and when it was registered and changed.
 *
 * @param props The module.
 * @returns The section.
 */
export function CustomerModuleOverview({ module }: ICustomerModuleProps): JSX.Element {
  const t = useRegistryText();
  const { i18n, modules } = useHost();
  const { state, reason } = customerModuleStateOf(module, modules);
  return (
    <PageSection title={t.fixed("overviewTitle")}>
      <DescriptionList
        items={[
          { term: t.fixed("columnSlug"), details: <Code>{module.slug}</Code> },
          { term: t.fixed("modulesAddress"), details: <Code>{`/${module.slug ?? ""}`}</Code> },
          { term: t.fixed("url"), details: <span className="break-all">{module.url}</span> },
          ...(module.description
            ? [{ term: t.fixed("modulesDescriptionLabel"), details: module.description }]
            : []),
          { term: t.fixed("columnStatus"), details: <ModuleStateBadge state={state} /> },
          ...(reason === undefined ? [] : [{ term: t.fixed("statusReason"), details: reason }]),
          { term: t.fixed("registeredAt"), details: formatDateTime(i18n.language, module.createdAt) },
          { term: t.fixed("changedAt"), details: formatDateTime(i18n.language, module.updatedAt) },
        ]}
      />
    </PageSection>
  );
}
