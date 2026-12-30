import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { useHost } from "../../../hooks/useHost.ts";
import type { INewMfaFactor } from "../interfaces/INewMfaFactor.ts";
import type { IStepUp } from "../interfaces/IStepUp.ts";
import { sendJsonApi } from "../services/sendJsonApi.ts";
import { withStepUp } from "../services/withStepUp.ts";
import { useInvalidateIdentity } from "./useInvalidateIdentity.ts";

/** The answer of `POST /auth/mfa-factors`. */
interface ICreatedDocument {
  /** The new app. */
  readonly data: { readonly id: string };
  /** The `otpauth://` URI, shown once. */
  readonly meta: { readonly credential: string };
}

/**
 * Adds an authenticator app for the user, `pending` until its first code
 * is confirmed (`POST /auth/mfa-factors`); asks for a new proof of identity
 * when the user already has an active one.
 *
 * @param stepUp Asks for the proof.
 * @returns The mutation, called with the app's name; `undefined` when the user cancelled.
 */
export function useAddMfaFactor(
  stepUp: IStepUp,
): UseMutationResult<INewMfaFactor | undefined, Error, string> {
  const { fetch } = useHost();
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
        return { id: document?.data.id ?? "", name, otpauthUri: document?.meta.credential ?? "" };
      }),
    onSettled: () => invalidate("mfa-factors"),
  });
}
