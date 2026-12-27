import {
  Card,
  CardContent,
  CardHeader,
  CopyButton,
  DescriptionList,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import { useSupportDetails } from "../hooks/useSupportDetails.ts";

/**
 * The technical details the support asks for, to read and to copy at once.
 *
 * @returns The card.
 */
export function SupportDetails(): JSX.Element {
  const t = useRegistryText();
  const details = useSupportDetails();
  const text = details.map(({ term, details: value }) => `${term}: ${value}`).join("\n");
  return (
    <Card>
      <CardHeader
        titleAs="h2"
        title={t("supportDetailsTitle")}
        description={t("supportDetailsDescription")}
        actions={<CopyButton value={text} label={t("supportCopyDetails")} />}
      />
      <CardContent>
        <DescriptionList items={details} />
      </CardContent>
    </Card>
  );
}
