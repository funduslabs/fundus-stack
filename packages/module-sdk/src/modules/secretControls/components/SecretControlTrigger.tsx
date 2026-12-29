import { type JSX, useId } from "react";
import { Button } from "../../components/components/Button.tsx";
import { PopoverTrigger } from "../../components/components/Popover.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import type { ISecretControlTriggerProps } from "../interfaces/ISecretControlTriggerProps.ts";

/**
 * The button of a `SecretControl` that opens its popover, named by the label
 * of the surrounding `Field` and its own text.
 *
 * @param props See {@link ISecretControlTriggerProps}.
 * @returns The button.
 */
export function SecretControlTrigger({ ref, field, hasReference }: ISecretControlTriggerProps): JSX.Element {
  const t = useUiTranslation();
  const ownId = useId();
  const id = field.id ?? ownId;
  return (
    <PopoverTrigger asChild>
      <Button
        ref={ref}
        id={id}
        size="sm"
        disabled={field.disabled}
        aria-labelledby={field.labelId === undefined ? undefined : `${field.labelId} ${id}`}
        aria-describedby={field["aria-describedby"]}
      >
        {hasReference ? t.fixed("secretControl.change") : t.fixed("secretControl.choose")}
      </Button>
    </PopoverTrigger>
  );
}
