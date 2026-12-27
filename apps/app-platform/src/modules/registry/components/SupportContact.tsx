import { Button, Card, CardHeader } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { PROTOTYPE_SUPPORT_CONTACT_URL } from "../constants/PROTOTYPE_SUPPORT_CONTACT_URL.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";

/**
 * What the support helps with, and the way to reach it.
 *
 * @returns The card.
 */
export function SupportContact(): JSX.Element {
  const t = useRegistryText();
  const contact = (
    <Button asChild variant="primary">
      <a href={PROTOTYPE_SUPPORT_CONTACT_URL} target="_blank" rel="noopener noreferrer">
        {t("supportContact")}
      </a>
    </Button>
  );
  return (
    <Card>
      <CardHeader
        titleAs="h2"
        title={t("supportContactTitle")}
        description={t("supportContactDescription")}
        actions={contact}
      />
    </Card>
  );
}
