import type { IUrlControlProblem } from "../../urlControls/interfaces/IUrlControlProblem.ts";
import type { IUrlMatch } from "../interfaces/IUrlMatch.ts";

/**
 * What is wrong with a URL that comes from a source.
 *
 * @param match The source and its address.
 * @returns The problem; `undefined` for an address that can be chosen.
 */
export function urlProblemOf({ address }: IUrlMatch): IUrlControlProblem | undefined {
  if (address === undefined) return "missing";
  return address.canBeChosen ? undefined : "unavailable";
}
