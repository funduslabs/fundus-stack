import { Alert } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { ILogoProblemProps } from "../interfaces/ILogoProblemProps.ts";

/**
 * Why a chosen file did not become the logo, announced to screen readers.
 *
 * @param props The text.
 * @returns The message, or nothing when nothing is wrong.
 */
export function LogoProblem({ text }: ILogoProblemProps): JSX.Element | null {
  if (text === undefined) return null;
  return (
    <Alert tone="danger" role="alert">
      {text}
    </Alert>
  );
}
