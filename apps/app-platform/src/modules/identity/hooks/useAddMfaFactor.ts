import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { useHost } from "../../../providers/HostProvider.tsx";
import type { INewMfaFactor } from "../interfaces/INewMfaFactor.ts";
import { sendJsonApi } from "../services/sendJsonApi.ts";
import { withStepUp } from "../services/withStepUp.ts";
import { useInvalidateIdentity } from "./useInvalidateIdentity.ts";
import { useStepUp } from "./useStepUp.ts";

/** The answer of `POST /auth/mfa-factors`. */
interface ICreatedDocument {
  /** The new app. */
  readonly data: { readonly id: string };
  /** The `otpauth://` URI, shown once. */
  readonly meta: { readonly secret: string };
}

/**
 * Adds an authenticator app for the user, `pending` until its first code
 * is confirmed (`POST /auth/mfa-factors`); asks for a new proof of identity
 * when the user already has an active one.
 *
 * @returns The mutation, called with the app's name; `undefined` when the user cancelled.
 */
export function useAddMfaFactor(): UseMutationResult<INewMfaFactor | undefined, Error, string> {
  const { fetch } = useHost();
  const stepUp = useStepUp();
  const invalidate = useInvalidateIdentity();
  return useMutation({
    mutationFn: (name) =>
      withStepUp(stepUp, async () => {
        const document = await sendJsonApi<ICreatedDocument>(fetch, {
          method: "POST",
          path: "/auth/mfa-factors",
          body: { data: { type: "mfa-factors", attributes: { kind: "totp", name } } },
          isIdempotent: true,
        });
        return { id: document?.data.id ?? "", name, otpauthUri: document?.meta.secret ?? "" };
      }),
    onSettled: () => invalidate("mfa-factors"),
  });
}
