import type { IVersionedIdentityProvider } from "@fundusstack/platform-sdk";
import type { IConfirmationState } from "../../../interfaces/IConfirmationState.ts";
import { useDeleteIdentityProvider } from "./useDeleteIdentityProvider.ts";
import { useIdentityProvidersText } from "./useIdentityProvidersText.ts";

/**
 * The question before an identity provider in the list is deleted.
 *
 * @param ask Asks a question.
 * @returns What asks it about a provider as read.
 */
export function useAskToDeleteProvider(
  ask: IConfirmationState["ask"],
): (provider: IVersionedIdentityProvider) => void {
  const t = useIdentityProvidersText();
  const remove = useDeleteIdentityProvider();
  return (provider) =>
    ask({
      title: t.fixed("detailDeleteTitle"),
      description: t("detailDeleteDescription", { name: provider.name ?? "" }),
      confirm: t.fixed("detailDeleteConfirm"),
      isDanger: true,
      run: () => remove.mutate(provider),
    });
}
