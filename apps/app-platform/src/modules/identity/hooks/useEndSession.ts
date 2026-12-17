import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { useHost } from "../../../providers/HostProvider.tsx";
import type { IOwnSession } from "../interfaces/IOwnSession.ts";
import { sendJsonApi } from "../services/sendJsonApi.ts";
import { useInvalidateIdentity } from "./useInvalidateIdentity.ts";

/**
 * Signs out another browser of the user (`DELETE /organization/users/{id}/sessions/{sessionId}`).
 *
 * @returns The mutation.
 */
export function useEndSession(): UseMutationResult<void, Error, Pick<IOwnSession, "id">> {
  const { fetch, session } = useHost();
  const invalidate = useInvalidateIdentity();
  const userId = encodeURIComponent(session.principal.id);
  return useMutation({
    mutationFn: async ({ id }) => {
      await sendJsonApi(fetch, {
        method: "DELETE",
        path: `/organization/users/${userId}/sessions/${encodeURIComponent(id)}`,
      });
    },
    onSettled: () => invalidate("sessions"),
  });
}
