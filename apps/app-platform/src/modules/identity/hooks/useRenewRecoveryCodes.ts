import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { useHost } from "../../../hooks/useHost.ts";
import type { IMfaFactor } from "../interfaces/IMfaFactor.ts";
import { sendJsonApi } from "../services/sendJsonApi.ts";
import { withStepUp } from "../services/withStepUp.ts";
import { useStepUp } from "./useStepUp.ts";

/** The answer of `POST /auth/mfa-factors/{id}/regenerate-recovery-codes`. */
interface ICodesDocument {
  /** The new codes, shown once. */
  readonly meta?: { readonly credential?: readonly string[] };
}

/**
 * Creates new recovery codes for an active authenticator app, which
 * invalidates its old ones (`POST /auth/mfa-factors/{id}/regenerate-recovery-codes`); always
 * asks for a new proof of identity unless the session was just confirmed.
 *
 * @returns The mutation, which returns the codes, or `undefined` when the user cancelled.
 */
export function useRenewRecoveryCodes(): UseMutationResult<
  readonly string[] | undefined,
  Error,
  Pick<IMfaFactor, "id">
> {
  const { fetch } = useHost();
  const stepUp = useStepUp();
  return useMutation({
    mutationFn: ({ id }) =>
      withStepUp(stepUp, async () => {
        const document = await sendJsonApi<ICodesDocument>(fetch, {
          method: "POST",
          path: `/auth/mfa-factors/${encodeURIComponent(id)}/regenerate-recovery-codes`,
        });
        return document?.meta?.credential ?? [];
      }),
  });
}
