import { Button } from "@fundusstack/ui";
import { Pause, Pencil, Play, Trash2 } from "lucide-react";
import type { JSX } from "react";
import { ConfirmButton } from "../../../components/ConfirmButton.tsx";
import { useDeleteIdentityProvider } from "../hooks/useDeleteIdentityProvider.ts";
import { useIdentityProvidersText } from "../hooks/useIdentityProvidersText.ts";
import { useSetIdentityProviderStatus } from "../hooks/useSetIdentityProviderStatus.ts";
import type { IIdentityProviderActionsProps } from "../interfaces/IIdentityProviderActionsProps.ts";

/**
 * The actions of a provider: editing it, enabling or disabling it, and
 * deleting it after a confirmation.
 *
 * @param props The provider and what opens its form.
 * @returns The buttons.
 */
export function IdentityProviderActions({
  provider,
  editButton,
  onEdit,
}: IIdentityProviderActionsProps): JSX.Element {
  const t = useIdentityProvidersText();
  const setStatus = useSetIdentityProviderStatus(provider);
  const remove = useDeleteIdentityProvider(provider);
  const isActive = provider.status === "active";
  const isBusy = setStatus.isPending || remove.isPending;
  return (
    <div className="flex flex-wrap gap-2">
      <Button ref={editButton} disabled={isBusy} onClick={onEdit}>
        <Pencil aria-hidden />
        {t("detailEdit")}
      </Button>
      <Button
        isLoading={setStatus.isPending}
        disabled={isBusy}
        onClick={() => setStatus.mutate(isActive ? "disabled" : "active")}
      >
        {isActive ? <Pause aria-hidden /> : <Play aria-hidden />}
        {t(isActive ? "detailDisable" : "detailEnable")}
      </Button>
      <ConfirmButton
        variant="danger"
        tone="danger"
        disabled={isBusy}
        title={t("detailDeleteTitle")}
        description={t("detailDeleteDescription", { name: provider.name ?? "" })}
        confirm={t("detailDeleteConfirm")}
        onConfirm={() => remove.mutate()}
      >
        <Trash2 aria-hidden />
        {t("detailDelete")}
      </ConfirmButton>
    </div>
  );
}
