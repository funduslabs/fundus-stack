import type { JSX } from "react";
import { Badge } from "../../components/components/Badge.tsx";
import { Card } from "../../components/components/Card.tsx";
import { STATS } from "../constants/STATS.ts";
import { useConsoleText } from "../hooks/useConsoleText.ts";

/**
 * The key figures on the example console's overview page.
 *
 * @returns A grid with one card per figure.
 */
export function OverviewStats(): JSX.Element {
  const t = useConsoleText();
  return (
    <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {STATS.map((stat) => (
        <Card key={stat.labelKey} className="gap-1 p-5">
          <p className="text-sm text-fg-muted">{t(stat.labelKey)}</p>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-display font-medium tracking-display tabular-nums">
              {stat.value}
            </span>
            <Badge tone={stat.tone}>{stat.change}</Badge>
          </div>
          <p className="text-sm text-fg-muted">{t(stat.hintKey)}</p>
        </Card>
      ))}
    </div>
  );
}
