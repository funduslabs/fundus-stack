import type { IUsageFlow } from "@fundusstack/module-sdk";
import { toast } from "@fundusstack/module-sdk/components";
import { useState } from "react";
import type { INewSecretForm } from "../interfaces/INewSecretForm.ts";
import type { IOpenFolder } from "../interfaces/IOpenFolder.ts";
import { useCreateSecret } from "./useCreateSecret.ts";
import { useSecretsText } from "./useSecretsText.ts";

/**
 * The form of a new secret in the open folder or another one of the internal store.
 *
 * @param open The open folder.
 * @param onDone Called once the secret is created.
 * @param flow Reports how the creation went.
 * @returns The state of the form.
 */
export function useNewSecretForm(open: IOpenFolder, onDone: () => void, flow: IUsageFlow): INewSecretForm {
  const t = useSecretsText();
  const { mutate, reset, isPending, error } = useCreateSecret(flow);
  const [path, setPath] = useState(open.path);
  const folders = open.folders.filter(({ attributes }) => attributes.sourceName === undefined);
  return {
    paths: folders.map(({ attributes }) => attributes.path ?? "/"),
    path,
    setPath,
    isPending,
    error,
    reset,
    submit: ({ name, value }) => {
      const handleSuccess = (): void => {
        toast(t("createSecretDone", { name }), { variant: "success" });
        reset();
        onDone();
      };
      const folderId = folders.find(({ attributes }) => attributes.path === path)?.id ?? "";
      mutate({ folderId, name, value }, { onSuccess: handleSuccess });
    },
  };
}
