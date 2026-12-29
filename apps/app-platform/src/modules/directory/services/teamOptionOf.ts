import type { IComboboxOption } from "@fundusstack/module-sdk/components";
import type { ITeam } from "@fundusstack/platform-sdk";

/**
 * A team as an option of a select.
 *
 * @param team The team.
 * @param ancestry The teams above it, from the top-level team down.
 * @param getPlace Says where a subteam belongs, from the path of the teams above it.
 * @returns The option; a subteam has its place below its name and is found by the names above it.
 */
export function teamOptionOf(
  team: ITeam,
  ancestry: readonly ITeam[],
  getPlace: (path: string) => string,
): IComboboxOption {
  const names = ancestry.map((ancestor) => ancestor.name ?? ancestor.id);
  return {
    value: team.id,
    label: team.name ?? team.id,
    ...(names.length > 0 && { description: getPlace(names.join(" / ")), keywords: names }),
  };
}
