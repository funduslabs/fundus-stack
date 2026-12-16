import type { IPolicy } from "../interfaces/IPolicy.ts";

/** The fictional policies of the example console. */
export const POLICIES: readonly [IPolicy, ...IPolicy[]] = [
  {
    id: "pol_01JD9A2B3C4D",
    name: "No write tools outside business hours",
    description: "Blocks tools that change data between 20:00 and 07:00 and on weekends, unless approved.",
    mode: "enforced",
    scope: "All servers",
    decisions24h: 18_402,
    blocked24h: 87,
    editedBy: "Alan Turing",
    editedAt: "Yesterday, 16:42",
  },
  {
    id: "pol_01JD9A5E6F7G",
    name: "Production data needs four-eyes approval",
    description: "Every query against warehouse tables tagged production needs a second approver.",
    mode: "enforced",
    scope: "warehouse",
    decisions24h: 6_380,
    blocked24h: 112,
    editedBy: "Grace Hopper",
    editedAt: "12 Nov 2026",
  },
  {
    id: "pol_01JD9A8H9J0K",
    name: "Agents may only post to their own channels",
    description: "Agents can send messages to channels they were added to, never to direct messages.",
    mode: "observe",
    scope: "teams",
    decisions24h: 2_406,
    blocked24h: 15,
    editedBy: "Ada Lovelace",
    editedAt: "3 days ago",
  },
  {
    id: "pol_01JD9AB1L2M3",
    name: "Contractors are read-only",
    description: "Members of the contractors group can use read tools only.",
    mode: "draft",
    scope: "All servers",
    decisions24h: 0,
    blocked24h: 0,
    editedBy: "Barbara Liskov",
    editedAt: "Today, 09:12",
  },
] as const;
