import { Checkbox, Field } from "@fundusstack/ui";
import type { JSX } from "react";
import type { IPrincipalCandidateItemProps } from "../interfaces/IPrincipalCandidateItemProps.ts";
import { principalKey } from "../services/principalKey.ts";

/**
 * One candidate with its checkbox; one that cannot be chosen shows as chosen and disabled.
 *
 * @param props The candidate and the choice.
 * @returns The item of the list.
 */
export function PrincipalCandidateItem({
  candidate,
  selected,
  onSelectedChange,
  excluded,
}: IPrincipalCandidateItemProps): JSX.Element {
  const key = principalKey(candidate);
  const isExcluded = excluded?.has(key) === true;
  function handleCheckedChange(checked: boolean | "indeterminate"): void {
    const next = new Map(selected);
    if (checked === true) next.set(key, { type: candidate.type, id: candidate.id });
    else next.delete(key);
    onSelectedChange(next);
  }
  return (
    <li>
      <Field
        orientation="horizontal"
        label={candidate.name}
        description={candidate.detail}
        disabled={isExcluded}
      >
        <Checkbox checked={isExcluded || selected.has(key)} onCheckedChange={handleCheckedChange} />
      </Field>
    </li>
  );
}
