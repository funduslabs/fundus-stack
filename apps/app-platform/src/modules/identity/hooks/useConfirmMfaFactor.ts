import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { useHost } from "../../../host/HostContext.tsx";
import type { IConfirmMfaFactorArgs } from "../interfaces/IConfirmMfaFactorArgs.ts";
import { sendJsonApi } from "../services/sendJsonApi.ts";
import { useInvalidateIdentity } from "./useInvalidateIdentity.ts";

/** The answer of `POST /auth/mfa-factors/{id}/verify`. */
interface IVerifiedDocument {
  /** The recovery codes of the app, shown once. */
  readonly meta?: { readonly recoveryCodes?: readonly string[] };
}

/**
 * Confirms a new authenticator app with its first code, which activates
 * it (`POST /auth/mfa-factors/{id}/verify`).
 *
 * @returns The mutation, which returns the app's recovery codes.
 */
export function useConfirmMfaFactor(): UseMutationResult<readonly string[], Error, IConfirmMfaFactorArgs> {
  const { fetch } = useHost();
  const invalidate = useInvalidateIdentity();
  return useMutation({
    mutationFn: async ({ id, code }) => {
      const document = await sendJsonApi<IVerifiedDocument>(fetch, {
        method: "POST",
        path: `/auth/mfa-factors/${encodeURIComponent(id)}/verify`,
        body: { data: { type: "mfa-codes", attributes: { code } } },
        isIdempotent: true,
      });
      return document?.meta?.recoveryCodes ?? [];
    },
    onSettled: () => invalidate("mfa-factors"),
  });
}
