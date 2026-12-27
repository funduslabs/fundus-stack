import { X } from "lucide-react";
import { type JSX, useRef } from "react";
import { IconButton } from "../../components/components/IconButton.tsx";
import { Popover } from "../../components/components/Popover.tsx";
import { useFieldControl } from "../../components/hooks/useFieldControl.ts";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import { cn } from "../../components/services/cn.ts";
import type { ISecretControlProps } from "../interfaces/ISecretControlProps.ts";
import { SecretControlPanel } from "./SecretControlPanel.tsx";
import { SecretControlTrigger } from "./SecretControlTrigger.tsx";

/**
 * The form control of a secret reference: the chosen secret as a chip and a
 * button that opens a popover to choose another one. Inside a `Field`, the
 * label, the help text and the error belong to the button. Presentational:
 * the product renders the chip and the content of the popover.
 *
 * @param props See {@link ISecretControlProps}.
 * @returns The chip, the buttons and, while open, the popover.
 */
export function SecretControl(props: ISecretControlProps): JSX.Element {
  const { reference, onRemove } = props;
  const t = useUiTranslation();
  const trigger = useRef<HTMLButtonElement>(null);
  const field = useFieldControl({ id: props.id, required: props.required, disabled: props.disabled });
  const hasReference = reference !== undefined && reference !== null;
  function handleRemove(): void {
    // The button that has the focus disappears with the secret.
    trigger.current?.focus();
    onRemove?.();
  }
  return (
    <div
      data-slot="secret-control"
      className={cn("flex max-w-full min-w-0 items-center gap-2", props.className)}
    >
      {reference}
      <Popover open={props.open} onOpenChange={props.onOpenChange}>
        <SecretControlTrigger ref={trigger} field={field} hasReference={hasReference} />
        <SecretControlPanel view={props.view}>{props.children}</SecretControlPanel>
      </Popover>
      {hasReference && onRemove && !field.required && (
        <IconButton
          size="sm"
          label={t("secretControl.remove")}
          icon={<X />}
          disabled={field.disabled}
          onClick={handleRemove}
        />
      )}
    </div>
  );
}
