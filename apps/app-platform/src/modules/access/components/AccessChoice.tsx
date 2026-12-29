import type { JSX } from "react";
import type { IAccessChoiceByKindProps } from "../interfaces/IAccessChoiceByKindProps.ts";
import { AllPermissionsChecklist } from "./AllPermissionsChecklist.tsx";
import { RoleChoice } from "./RoleChoice.tsx";

/**
 * The roles or the permissions to give, as tiles.
 *
 * @param props The kind, what the subject holds, the choice and the search.
 * @returns The choice.
 */
export function AccessChoice({ kind, assigned, ...choice }: IAccessChoiceByKindProps): JSX.Element {
  if (kind === "roles") return <RoleChoice assigned={assigned} {...choice} />;
  return <AllPermissionsChecklist locked={assigned} {...choice} />;
}
