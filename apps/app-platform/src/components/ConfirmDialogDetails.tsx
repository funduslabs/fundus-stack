import type { JSX } from "react";
import type { IConfirmDialogDetailsProps } from "../interfaces/IConfirmDialogDetailsProps.ts";

/**
 * The facts of a confirmation below its description, e.g. a client id.
 *
 * @param props See {@link IConfirmDialogDetailsProps}.
 * @returns The list of facts.
 */
export function ConfirmDialogDetails({ id, details }: IConfirmDialogDetailsProps): JSX.Element {
  return (
    <ul id={id} className="flex flex-col gap-1 text-sm text-fg-muted">
      {details.map((detail) => (
        <li key={detail} className="break-all">
          {detail}
        </li>
      ))}
    </ul>
  );
}
