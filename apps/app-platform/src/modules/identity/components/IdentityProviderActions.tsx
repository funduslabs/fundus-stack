import { Button } from "@fundusstack/module-sdk/components";
import { Pause, Pencil, Play, Trash2 } from "lucide-react";
import type { JSX } from "react";
import { PLATFORM_FEATURES } from "../../../constants/PLATFORM_FEATURES.ts";
import { useIsFeatureOff } from "../../../hooks/useIsFeatureOff.ts";
import { ConfirmButton } from "../../../components/ConfirmButton.tsx";
import { useDeleteIdentityProvider } from "../hooks/useDeleteIdentityProvider.ts";
import { useIdentityProvidersText } from "../hooks/useIdentityProvidersText.ts";
import { useSetIdentityProviderStatus } from "../hooks/useSetIdentityProviderStatus.ts";
import type { IIdentityProviderActionsProps } from "../interfaces/IIdentityProviderActionsProps.ts";

/**
 * The actions of a provider: editing it, enabling or disabling it, and
 * deleting it after a confirmation; only the deletion where identity
 * providers are off.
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
  const isOff = useIsFeatureOff(PLATFORM_FEATURES.connectIdentityProviders);
  const setStatus = useSetIdentityProviderStatus();
  const remove = useDeleteIdentityProvider();
  const isActive = provider.status === "active";
  const isBusy = setStatus.isPending || remove.isPending;
  return (
    <div className="flex flex-wrap gap-2">
      {!isOff && (
        <ChangeButtons
          isActive={isActive}
          isBusy={isBusy}
          isPending={setStatus.isPending}
          editButton={editButton}
          onEdit={onEdit}
          onToggle={() => setStatus.mutate({ provider, status: isActive ? "disabled" : "active" })}
        />
      )}
      <ConfirmButton
        variant="danger"
        tone="danger"
        disabled={isBusy}
        title={t.fixed("detailDeleteTitle")}
        description={t("detailDeleteDescription", { name: provider.name ?? "" })}
        confirm={t.fixed("detailDeleteConfirm")}
        onConfirm={() => remove.mutate(provider)}
      >
        <Trash2 aria-hidden />
        {t.fixed("detailDelete")}
      </ConfirmButton>
    </div>
  );
}

/** Editing the provider, and enabling or disabling it. */
function ChangeButtons(
  props: Pick<IIdentityProviderActionsProps, "editButton" | "onEdit"> & {
    readonly isActive: boolean;
    readonly isBusy: boolean;
    readonly isPending: boolean;
    readonly onToggle: () => void;
  },
): JSX.Element {
  const { isActive, isBusy } = props;
  const t = useIdentityProvidersText();
  return (
    <>
      <Button ref={props.editButton} disabled={isBusy} onClick={props.onEdit}>
        <Pencil aria-hidden />
        {t.fixed("detailEdit")}
      </Button>
      <Button isLoading={props.isPending} disabled={isBusy} onClick={props.onToggle}>
        {isActive ? <Pause aria-hidden /> : <Play aria-hidden />}
        {t.fixed(isActive ? "detailDisable" : "detailEnable")}
      </Button>
    </>
  );
}
