import { formatSecretUri, isSecretPath, parseSecretUri } from "@fundusstack/platform-sdk/secrets";
import type { ISecretAddress } from "../../secretControls/interfaces/ISecretAddress.ts";
import { useState } from "react";
import { usePlatform } from "../../../PlatformContext.tsx";
import type { ISecretFieldControlProps } from "../interfaces/ISecretFieldControlProps.ts";
import type { ISecretFieldState } from "../interfaces/ISecretFieldState.ts";
import { recentSecretsKey } from "../services/recentSecretsKey.ts";
import { rememberRecentSecret } from "../services/rememberRecentSecret.ts";

/**
 * The popover of a `SecretField` and what the user does in it.
 *
 * @param props The props of the field.
 * @returns What the field holds and its handlers.
 */
export function useSecretField(props: ISecretFieldControlProps): ISecretFieldState {
  const { value, onChange, defaultFolder } = props;
  const platform = usePlatform();
  const uri = value === null ? undefined : parseSecretUri(value);
  const fallback = defaultFolder !== undefined && isSecretPath(defaultFolder) ? defaultFolder : "/";
  const [isOpen, setIsOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [path, setPath] = useState(fallback);
  function handleOpenChange(isNowOpen: boolean): void {
    if (isNowOpen) {
      setIsCreating(false);
      setPath(uri?.folder ?? fallback);
    }
    setIsOpen(isNowOpen);
  }
  function handleSelect(secret: ISecretAddress): void {
    const reference = formatSecretUri({ folder: secret.path, name: secret.name });
    rememberRecentSecret(recentSecretsKey(platform), reference);
    setIsOpen(false);
    if (reference !== value) onChange(reference);
  }
  return {
    isOpen,
    isCreating,
    path,
    address: uri === undefined ? null : { path: uri.folder, name: uri.name },
    handleOpenChange,
    handlePathChange: setPath,
    handleCreate: () => setIsCreating(true),
    handleCancel: () => setIsCreating(false),
    handleSelect,
    handleRemove: () => onChange(null),
  };
}
