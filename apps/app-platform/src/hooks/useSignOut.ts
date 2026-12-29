import { FundusError } from "@fundusstack/platform-sdk/core";
import { toast } from "@fundusstack/module-sdk/components";
import { useMutation } from "@tanstack/react-query";
import type { IUseSignOutArgs } from "../interfaces/IUseSignOutArgs.ts";

/** The user's current session, which signing out ends. */
const CURRENT_SESSION = "/api/platform/v1/auth/sessions/current";

/**
 * Signing out: ends the session at the platform, then leaves the console
 * (`onSignedOut`). A session that already ended counts as signed out and
 * leaves for the start page; any other failure says so and can be retried.
 * It takes the console's query client, as the console's provider is below it.
 *
 * @param args The platform API, the texts, the query client and what follows sign-out.
 * @returns The function that signs out.
 */
export function useSignOut(args: IUseSignOutArgs): () => void {
  const { fetch, i18n, queryClient, onSignedOut } = args;
  const { mutate } = useMutation(
    {
      mutationFn: async () => {
        await fetch(CURRENT_SESSION, { method: "DELETE" });
      },
      onSuccess: onSignedOut,
      onError: (error) => {
        if (error instanceof FundusError && error.code === "unauthenticated") return location.assign("/");
        return toast(i18n.fixed("shell.signOutFailed"), { variant: "error" });
      },
    },
    queryClient,
  );
  return () => mutate();
}
