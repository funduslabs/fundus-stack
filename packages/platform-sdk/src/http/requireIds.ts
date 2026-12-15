import { FundusError } from "@fundusstack/core";

/** Refuses an empty list of ids and checks each with `requireOne` before it is sent. */
export function requireIds(ids: readonly string[], requireOne: (id: string) => string): string[] {
  if (ids.length === 0) throw new FundusError("bad_request", "Name at least one role or permission.");
  return ids.map(requireOne);
}
