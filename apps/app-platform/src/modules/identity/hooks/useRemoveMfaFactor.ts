import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { useHost } from "../../../providers/HostProvider.tsx";
import type { IMfaFactor } from "../interfaces/IMfaFactor.ts";
import { sendJsonApi } from "../services/sendJsonApi.ts";
import { withStepUp } from "../services/withStepUp.ts";
import { useInvalidateIdentity } from "./useInvalidateIdentity.ts";
import { useStepUp } from "./useStepUp.ts";

/**
 * Removes one of the user's authenticator apps with its recovery codes
 * (`DELETE /auth/mfa-factors/{id}`); asks for a new proof of identity for
 * an active one.
 *
 * @returns The mutation, which returns `false` when the user cancelled.
 */
export function useRemoveMfaFactor(): UseMutationResult<boolean, Error, Pick<IMfaFactor, "id">> {
  const { fetch } = useHost();
  const stepUp = useStepUp();
  const invalidate = useInvalidateIdentity();
  return useMutation({
    mutationFn: async ({ id }) => {
      const removed = await withStepUp(stepUp, async () => {
        await sendJsonApi(fetch, { method: "DELETE", path: `/auth/mfa-factors/${encodeURIComponent(id)}` });
        return true;
      });
      return removed === true;
    },
    onSettled: () => invalidate("mfa-factors"),
  });
}
