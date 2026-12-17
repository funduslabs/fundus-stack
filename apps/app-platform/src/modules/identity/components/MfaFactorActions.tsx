import type { JSX } from "react";
import type { IMfaFactorActionsProps } from "../interfaces/IMfaFactorActionsProps.ts";
import { RemoveFactorButton } from "./RemoveFactorButton.tsx";
import { RenewCodesButton } from "./RenewCodesButton.tsx";

/**
 * What the user does with one of their authenticator apps: new recovery
 * codes for an active one, and removing it unless the platform keeps it.
 *
 * @param props See {@link IMfaFactorActionsProps}.
 * @returns The buttons.
 */
export function MfaFactorActions({ factor, isLocked }: IMfaFactorActionsProps): JSX.Element {
  return (
    <div className="flex justify-end gap-1">
      {factor.status === "active" && <RenewCodesButton factor={factor} />}
      {!isLocked && <RemoveFactorButton factor={factor} />}
    </div>
  );
}
