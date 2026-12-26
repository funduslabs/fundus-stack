import type { IApiKey } from "../interfaces/IApiKey.ts";

/** The fictional API keys of the example console's tenant. */
export const API_KEYS: readonly IApiKey[] = [
  {
    id: "key_01",
    name: "CI pipeline",
    prefix: "fnd_live_7Hq2",
    created: "12 Nov 2026",
    lastUsed: "2 min ago",
  },
  { id: "key_02", name: "SIEM export", prefix: "fnd_live_Lw9X", created: "3 Oct 2026", lastUsed: "1 h ago" },
  {
    id: "key_03",
    name: "Staging smoke tests",
    prefix: "fnd_test_0aRk",
    created: "28 Sep 2026",
    lastUsed: "Never",
  },
] as const;
