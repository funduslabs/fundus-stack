import type { IStat } from "../interfaces/IStat.ts";

/** The key figures on the overview page of the example console. */
export const STATS: readonly IStat[] = [
  {
    labelKey: "console.overviewPage.toolCallsToday",
    value: "21,920",
    change: "+12.4%",
    tone: "success",
    hintKey: "console.overviewPage.vsYesterday",
  },
  {
    labelKey: "console.overviewPage.blockedByPolicy",
    value: "214",
    change: "+3.1%",
    tone: "warning",
    hintKey: "console.overviewPage.shareOfCalls",
  },
  {
    labelKey: "console.overviewPage.activeAgents",
    value: "38",
    change: "+2",
    tone: "neutral",
    hintKey: "console.overviewPage.acrossServers",
  },
  {
    labelKey: "console.overviewPage.p95Latency",
    value: "184 ms",
    change: "−22 ms",
    tone: "success",
    hintKey: "console.overviewPage.gatewayOverheadHint",
  },
] as const;
