import type { IUsageMeter } from "../interfaces/IUsageMeter.ts";

/** The usage meters on the server page of the example console. */
export const USAGE_METERS: readonly IUsageMeter[] = [
  { labelKey: "console.serverDetailPage.toolCalls", value: 184_220, max: 250_000 },
  { labelKey: "console.serverDetailPage.approvalsRequested", value: 412, max: 500 },
  { labelKey: "console.serverDetailPage.errorBudgetUsed", value: 37, max: 100, unit: "%" },
] as const;
