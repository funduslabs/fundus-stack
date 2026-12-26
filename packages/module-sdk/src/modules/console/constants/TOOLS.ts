import type { ITool } from "../interfaces/ITool.ts";

/** The fictional tools of a server in the example console. */
export const TOOLS: readonly ITool[] = [
  {
    name: "search_code",
    description: "Search code across repositories",
    access: "read",
    calls: 3_912,
    p95: 184,
  },
  { name: "get_file_contents", description: "Read a file at a ref", access: "read", calls: 2_877, p95: 96 },
  {
    name: "list_pull_requests",
    description: "List pull requests with filters",
    access: "read",
    calls: 811,
    p95: 142,
  },
  { name: "create_pull_request", description: "Open a pull request", access: "write", calls: 204, p95: 611 },
  {
    name: "merge_pull_request",
    description: "Merge an approved pull request",
    access: "write",
    calls: 37,
    p95: 1_208,
  },
  {
    name: "create_issue",
    description: "Open an issue in a repository",
    access: "write",
    calls: 571,
    p95: 377,
  },
] as const;
