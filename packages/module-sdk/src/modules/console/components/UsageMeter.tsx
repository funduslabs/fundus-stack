import type { JSX } from "react";
import { Progress } from "../../components/components/Progress.tsx";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import type { IUsageMeterProps } from "../interfaces/IUsageMeterProps.ts";

/**
 * One usage meter on a server's page in the example console; it turns to warning above 80 %.
 *
 * @param props See {@link IUsageMeterProps}.
 * @returns The label and value above the progress bar.
 */
export function UsageMeter({ meter }: IUsageMeterProps): JSX.Element {
  const t = useConsoleText();
  const label = t(meter.labelKey);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between text-sm">
        <span className="text-fg-muted">{label}</span>
        <span className="font-medium tabular-nums">
          {meter.value.toLocaleString("en")}
          {meter.unit ?? t("console.serverDetailPage.ofMax", { max: meter.max.toLocaleString("en") })}
        </span>
      </div>
      <Progress
        value={meter.value}
        max={meter.max}
        tone={meter.value / meter.max > 0.8 ? "warning" : "data"}
        aria-label={label}
      />
    </div>
  );
}
