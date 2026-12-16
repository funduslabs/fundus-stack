import type { JSX } from "react";
import { AXIS_HOURS } from "../constants/AXIS_HOURS.ts";
import { HOURLY_CALLS } from "../constants/HOURLY_CALLS.ts";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import { CallsChartBars } from "./CallsChartBars.tsx";

/**
 * The chart of tool calls per hour over the last 24 hours in the example console.
 *
 * @returns The total above the bars and their axes.
 */
export function CallsChart(): JSX.Element {
  const t = useConsoleText();
  const max = Math.max(...HOURLY_CALLS);
  const total = HOURLY_CALLS.reduce<number>((sum, value) => sum + value, 0);
  return (
    <div>
      <div className="mb-4 flex items-baseline gap-3">
        <span className="text-3xl font-display font-medium tracking-display tabular-nums">
          {total.toLocaleString("en")}
        </span>
        <span className="text-sm text-fg-muted">{t("console.overviewPage.callsInTheLast24")}</span>
      </div>
      <p className="sr-only">
        {t("console.overviewPage.toolCallsPerHourOver", { max: max.toLocaleString("en") })}
      </p>
      <CallsChartBars calls={HOURLY_CALLS} max={max} />
      <div className="mt-2 ml-12 flex justify-between text-xs text-fg-muted tabular-nums">
        {AXIS_HOURS.map((hour) => (
          <span key={hour}>{hour}</span>
        ))}
      </div>
    </div>
  );
}
