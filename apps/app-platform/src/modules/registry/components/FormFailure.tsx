import { Alert } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IFormFailureProps } from "../interfaces/IFormFailureProps.ts";

/**
 * A failure of a form that belongs to no field, announced at once.
 *
 * @param props What failed and why.
 * @returns The alert, or nothing.
 */
export function FormFailure({ title, failure }: IFormFailureProps): JSX.Element | null {
  if (failure === undefined) return null;
  return (
    <Alert tone="danger" role="alert" title={title}>
      {failure}
    </Alert>
  );
}
