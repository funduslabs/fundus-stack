import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { useHost } from "../../../providers/HostProvider.tsx";
import type { IReauthentication } from "../interfaces/IReauthentication.ts";
import { sendJsonApi } from "../services/sendJsonApi.ts";

/**
 * Confirms the session of the page with a code of an authenticator app or
 * a recovery code, which is then spent (`POST /auth/sessions/current/reauthenticate`).
 *
 * @returns The mutation.
 */
export function useReauthenticate(): UseMutationResult<void, Error, IReauthentication> {
  const { fetch } = useHost();
  return useMutation({
    mutationFn: async ({ kind, value }) => {
      await sendJsonApi(fetch, {
        method: "POST",
        path: "/auth/sessions/current/reauthenticate",
        body: { data: { type: "mfa-codes", attributes: { [kind]: value } } },
        isIdempotent: true,
      });
    },
  });
}
