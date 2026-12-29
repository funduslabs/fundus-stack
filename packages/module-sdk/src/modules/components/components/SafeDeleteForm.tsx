import { type ChangeEvent, type JSX, type SubmitEvent, useState } from "react";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { ISafeDeleteFormProps } from "../interfaces/ISafeDeleteFormProps.ts";
import {
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./AlertDialog.tsx";
import { Button } from "./Button.tsx";
import { Field } from "./Field.tsx";
import { Input } from "./Input.tsx";

/**
 * The question of a `SafeDeleteDialog`, the field for the word and the
 * buttons. It starts empty each time the dialog opens.
 *
 * @param props See {@link ISafeDeleteFormProps}.
 * @returns The form.
 */
export function SafeDeleteForm(props: ISafeDeleteFormProps): JSX.Element {
  const { word, inputRef, onOpenChange, onConfirm } = props;
  const t = useUiTranslation();
  const [typed, setTyped] = useState("");
  const isConfirmed = word === undefined || typed.trim() === word.trim();
  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    setTyped(event.target.value);
  }
  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    // The dialog may sit inside another form in the React tree.
    event.stopPropagation();
    if (!isConfirmed) return;
    onConfirm();
    onOpenChange(false);
  }
  return (
    <form onSubmit={handleSubmit}>
      <AlertDialogHeader>
        <AlertDialogTitle>{props.title}</AlertDialogTitle>
        <AlertDialogDescription>{props.description}</AlertDialogDescription>
      </AlertDialogHeader>
      {word !== undefined && (
        <Field label={t("safeDelete.label", { word })} className="px-6 pt-2 pb-4">
          <Input ref={inputRef} value={typed} onChange={handleChange} autoComplete="off" spellCheck={false} />
        </Field>
      )}
      <AlertDialogFooter>
        <AlertDialogCancel>{t.fixed("safeDelete.cancel")}</AlertDialogCancel>
        <Button type="submit" variant="danger" disabled={!isConfirmed}>
          {props.confirmLabel ?? t.fixed("safeDelete.delete")}
        </Button>
      </AlertDialogFooter>
    </form>
  );
}
