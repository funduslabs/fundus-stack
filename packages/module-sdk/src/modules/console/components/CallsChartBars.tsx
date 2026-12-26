import type { JSX } from "react";
import type { ICallsChartBarsProps } from "../interfaces/ICallsChartBarsProps.ts";

/**
 * The bars and the value axis of the example console's chart of tool calls, hidden from assistive technology.
 *
 * @param props See {@link ICallsChartBarsProps}.
 * @returns The value axis next to one bar per hour.
 */
export function CallsChartBars({ calls, max }: ICallsChartBarsProps): JSX.Element {
  return (
    <div aria-hidden="true" className="grid h-36 grid-cols-[auto_1fr] gap-3">
      <div className="flex flex-col justify-between text-end text-xs text-fg-muted tabular-nums">
        <span>{max.toLocaleString("en")}</span>
        <span>{Math.round(max / 2).toLocaleString("en")}</span>
        <span>{0}</span>
      </div>
      <div className="flex items-end gap-1 border-b border-l border-border-subtle pl-1">
        {calls.map((value, hour) => (
          <div
            // oxlint-disable-next-line react/no-array-index-key -- one bar per hour
            key={hour}
            className="flex-1 bg-data/85 hover:bg-data"
            style={{ height: `${(value / max) * 100}%` }}
          />
        ))}
      </div>
    </div>
  );
}
