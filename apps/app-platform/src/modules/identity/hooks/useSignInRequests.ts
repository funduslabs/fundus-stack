import type { IMfaSubmission } from "@fundusstack/module-sdk/components";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import type { ISignInApi } from "../interfaces/ISignInApi.ts";
import type { ISignInRequests } from "../interfaces/ISignInRequests.ts";

/**
 * The requests of the sign-in flow: every step on the sign-in a mutation,
 * every read a query that is fetched afresh each time the flow asks.
 *
 * @param api The platform's sign-in API.
 * @returns The requests, with the signatures of the API.
 */
export function useSignInRequests(api: ISignInApi): ISignInRequests {
  const queryClient = useQueryClient();
  const { mutateAsync: start } = useMutation({ mutationFn: (email: string) => api.start(email) });
  const { mutateAsync: startSso } = useMutation({
    mutationFn: ([identityProviderId, returnTo]: readonly [string, string]) =>
      api.startSso(identityProviderId, returnTo),
  });
  const { mutateAsync: verifyEmailCode } = useMutation({
    mutationFn: ([id, code]: readonly [string, string]) => api.verifyEmailCode(id, code),
  });
  const { mutateAsync: resendCode } = useMutation({ mutationFn: (id: string) => api.resendCode(id) });
  const { mutateAsync: enrollMfa } = useMutation({
    mutationFn: ([id, name]: readonly [string, string]) => api.enrollMfa(id, name),
  });
  const { mutateAsync: verifyMfa } = useMutation({
    mutationFn: ([id, submission]: readonly [string, IMfaSubmission]) => api.verifyMfa(id, submission),
  });
  return useMemo(() => {
    const read = <TData>(key: string, queryFn: () => Promise<TData>): Promise<TData> =>
      queryClient.fetchQuery({ queryKey: ["identity", "signIn", key], queryFn, staleTime: 0 });
    return {
      start: (email) => start(email),
      startSso: (identityProviderId, returnTo) => startSso([identityProviderId, returnTo]),
      verifyEmailCode: (id, code) => verifyEmailCode([id, code]),
      resendCode: (id) => resendCode(id),
      enrollMfa: (id, name) => enrollMfa([id, name]),
      verifyMfa: (id, submission) => verifyMfa([id, submission]),
      read: (id) => read(id, () => api.read(id)),
      methods: () => read("methods", () => api.methods()),
      hasSession: () => read("hasSession", () => api.hasSession()),
      sessionEmail: () => read("sessionEmail", () => api.sessionEmail()),
    };
  }, [api, queryClient, start, startSso, verifyEmailCode, resendCode, enrollMfa, verifyMfa]);
}
