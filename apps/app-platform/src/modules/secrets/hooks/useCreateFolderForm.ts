import { toast } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";
import { SECRETS_PATH } from "../../../constants/SECRETS_PATH.ts";
import { EMPTY_FOLDER_DRAFT } from "../constants/EMPTY_FOLDER_DRAFT.ts";
import { FOLDER_NAME_PATTERN } from "../constants/FOLDER_NAME_PATTERN.ts";
import type { ICreateFolderForm } from "../interfaces/ICreateFolderForm.ts";
import type { ICreateFolderFormProps } from "../interfaces/ICreateFolderFormProps.ts";
import type { IFolderDraft } from "../interfaces/IFolderDraft.ts";
import { folderSearchOf } from "../services/folderSearchOf.ts";
import { joinPath } from "../services/joinPath.ts";
import { useCreateFolder } from "./useCreateFolder.ts";
import { useSecretsErrorText } from "./useSecretsErrorText.ts";
import { useSecretsText } from "./useSecretsText.ts";

/**
 * The form of a new folder: checks the name and the source before it sends,
 * and opens the folder once it is created.
 *
 * @param props The folder the new one is created in, and what closes the dialog.
 * @returns The state of the form.
 */
export function useCreateFolderForm({ open, onDone }: ICreateFolderFormProps): ICreateFolderForm {
  const t = useSecretsText();
  const describe = useSecretsErrorText();
  const navigate = useNavigate();
  const create = useCreateFolder();
  const [draft, setDraft] = useState<IFolderDraft>(EMPTY_FOLDER_DRAFT);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const { name, isFromSource, sourceId, sourcePath } = draft;
  const isNameValid = FOLDER_NAME_PATTERN.test(name);
  const isSourceMissing = isFromSource && sourceId === "";
  const handleCreated = (): void => {
    toast(t("createFolderDone", { name }), { variant: "success" });
    onDone();
    void navigate({ to: SECRETS_PATH, search: folderSearchOf(joinPath(open.path, name)) });
  };
  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    setHasSubmitted(true);
    if (!isNameValid || isSourceMissing || create.isPending) return;
    const source = isFromSource ? { id: sourceId, path: sourcePath } : undefined;
    create.mutate({ parentId: open.folder?.id ?? "", name, source }, { onSuccess: handleCreated });
  };
  return {
    draft,
    change: (changes) => setDraft((current) => ({ ...current, ...changes })),
    nameError: hasSubmitted && !isNameValid ? t("createFolderNameInvalid") : undefined,
    sourceError: hasSubmitted && isSourceMissing ? t("createFolderSourceMissing") : undefined,
    failure: create.error === null ? undefined : describe(create.error),
    isPending: create.isPending,
    handleSubmit,
  };
}
