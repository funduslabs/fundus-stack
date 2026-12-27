import type { JSX } from "react";
import { Badge } from "../../components/components/Badge.tsx";
import { Button } from "../../components/components/Button.tsx";
import { Card, CardContent, CardFooter, CardHeader } from "../../components/components/Card.tsx";
import { DescriptionList } from "../../components/components/DescriptionList.tsx";
import { Code } from "../../components/components/Code.tsx";
import { POLICY_MODE_LABEL } from "../constants/POLICY_MODE_LABEL.ts";
import { POLICY_MODE_TONE } from "../constants/POLICY_MODE_TONE.ts";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import type { IPolicyDetailCardProps } from "../interfaces/IPolicyDetailCardProps.ts";
import { PolicyDefinition } from "./PolicyDefinition.tsx";

/**
 * The selected policy on the example console's page of policies.
 *
 * @param props See {@link IPolicyDetailCardProps}.
 * @returns The card with the policy's details and definition.
 */
export function PolicyDetailCard({ policy }: IPolicyDetailCardProps): JSX.Element {
  const t = useConsoleText();
  const decisions = policy.decisions24h.toLocaleString("en");
  const blocked = policy.blocked24h.toLocaleString("en");
  return (
    <Card>
      <CardHeader
        title={policy.name}
        description={policy.description}
        titleAs="h2"
        actions={<Badge tone={POLICY_MODE_TONE[policy.mode]}>{t(POLICY_MODE_LABEL[policy.mode])}</Badge>}
      />
      <CardContent className="flex flex-col gap-5">
        <DescriptionList
          items={[
            { term: t("console.policiesPage.policyId"), details: <Code>{policy.id}</Code> },
            { term: t("console.policiesPage.appliesTo"), details: policy.scope },
            {
              term: t("console.policiesPage.lastEdited"),
              details: t("console.policiesPage.editedAtBy", { at: policy.editedAt, by: policy.editedBy }),
            },
            {
              term: t("console.policiesPage.last24Hours"),
              details: t("console.policiesPage.decisionsInLast24Hours", { decisions, blocked }),
            },
          ]}
        />
        <PolicyDefinition />
      </CardContent>
      <CardFooter className="justify-end">
        <Button>{t("console.policiesPage.simulate")}</Button>
        <Button variant="primary">{t("console.policiesPage.editPolicy")}</Button>
      </CardFooter>
    </Card>
  );
}
