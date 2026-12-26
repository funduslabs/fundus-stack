import type { JSX } from "react";
import { Button } from "../../components/components/Button.tsx";
import type { ISubmitButtonProps } from "../interfaces/ISubmitButtonProps.ts";

/**
 * The main button of a step's form.
 *
 * @param props See {@link ISubmitButtonProps}.
 * @returns A full-width primary submit button.
 */
export function SubmitButton({ isDisabled, isPending, children }: ISubmitButtonProps): JSX.Element {
  return (
    <Button
      type="submit"
      variant="primary"
      size="lg"
      className="mt-1 w-full"
      disabled={isDisabled}
      isLoading={isPending}
    >
      {children}
    </Button>
  );
}
