import { SegmentedControl, SegmentedControlItem } from "@fundusstack/module-sdk/components";
import { type JSX, useId } from "react";
import type { IChoiceControlProps } from "../interfaces/IChoiceControlProps.ts";

/**
 * One of a few options under a label, e.g. the language or the theme.
 *
 * @param props See {@link IChoiceControlProps}.
 * @returns The label and its segmented control.
 */
export function ChoiceControl({ label, value, choices, onValueChange }: IChoiceControlProps): JSX.Element {
  const labelId = useId();
  function handleValueChange(next: string): void {
    onValueChange(next);
  }
  return (
    <div className="flex flex-col items-start gap-1.5">
      <span id={labelId} className="text-sm font-medium text-fg">
        {label}
      </span>
      <SegmentedControl aria-labelledby={labelId} value={value} onValueChange={handleValueChange}>
        {choices.map((choice) => (
          <SegmentedControlItem key={choice.value} value={choice.value} lang={choice.lang}>
            {choice.label}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </div>
  );
}
