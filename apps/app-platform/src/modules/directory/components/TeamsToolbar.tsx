import { Field, Input, Switch } from "@fundusstack/module-sdk/components";
import type { ChangeEvent, JSX } from "react";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import type { ITeamsToolbarProps } from "../interfaces/ITeamsToolbarProps.ts";

/**
 * The search of the teams and, on the right, the switch that adds their members to the tree.
 *
 * @param props The search, the switch and what changes them.
 * @returns The controls above the tree.
 */
export function TeamsToolbar(props: ITeamsToolbarProps): JSX.Element {
  const t = useDirectoryText();
  const searchLabel = t(props.shouldShowMembers ? "teamsSearchWithMembers" : "teamsSearch");
  function handleSearchChange(event: ChangeEvent<HTMLInputElement>): void {
    props.onSearchChange(event.target.value);
  }
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <Field label={searchLabel} isLabelHidden className="w-full max-w-sm">
        <Input type="search" placeholder={searchLabel} value={props.search} onChange={handleSearchChange} />
      </Field>
      <Field orientation="horizontal" label={t.fixed("teamsShowMembers")} className="w-fit">
        <Switch
          size="sm"
          checked={props.shouldShowMembers}
          onCheckedChange={props.onShouldShowMembersChange}
        />
      </Field>
    </div>
  );
}
