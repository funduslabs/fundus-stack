import type { IApproval } from "../interfaces/IApproval.ts";

/** The fictional requests that wait for approval in the example console. */
export const APPROVALS: readonly IApproval[] = [
  {
    id: "apr_1",
    who: "Alan Turing",
    what: "Run query on warehouse.finance_q4",
    why: "Quarterly report for the board",
    age: "4 min",
  },
  {
    id: "apr_2",
    who: "release-bot",
    what: "merge_pull_request on github-production",
    why: "Release 2026.11.3",
    age: "12 min",
  },
  {
    id: "apr_3",
    who: "Ken Thompson",
    what: "Access to servicenow for 8 hours",
    why: "On-call incident INC0042117",
    age: "38 min",
  },
] as const;
