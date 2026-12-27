import type { JSX } from "react";
import { Card, CardContent, CardHeader } from "../../components/components/Card.tsx";
import { USAGE_METERS } from "../constants/USAGE_METERS.ts";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import { UsageMeter } from "./UsageMeter.tsx";

/**
 * A server's usage this month in the example console.
 *
 * @returns The card with one meter per limit.
 */
export function ServerUsageCard(): JSX.Element {
  const t = useConsoleText();
  return (
    <Card>
      <CardHeader title={t("console.serverDetailPage.usageThisMonth")} titleAs="h2" />
      <CardContent className="flex flex-col gap-5">
        {USAGE_METERS.map((meter) => (
          <UsageMeter key={meter.labelKey} meter={meter} />
        ))}
      </CardContent>
    </Card>
  );
}
