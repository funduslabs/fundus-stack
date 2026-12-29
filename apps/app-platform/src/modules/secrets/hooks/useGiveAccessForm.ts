import { type IPrincipalReference, principalKey, toast } from "@fundusstack/module-sdk/components";
import { type FormEvent, useState } from "react";
import { PEOPLE_TYPES } from "../constants/PEOPLE_TYPES.ts";
import { PRINCIPAL_TYPES } from "../constants/PRINCIPAL_TYPES.ts";
import type { IGiveAccessDialogProps } from "../interfaces/IGiveAccessDialogProps.ts";
import type { IGiveAccessForm } from "../interfaces/IGiveAccessForm.ts";
import type { ISecretRight } from "../interfaces/ISecretRight.ts";
import { useGiveAccess } from "./useGiveAccess.ts";
import { useSecretsText } from "./useSecretsText.ts";

/**
 * The form that gives a right on a folder. Only people can see values, so
 * service accounts are neither offered nor sent for that right.
 *
 * @param props The folder, its rights and what closes the dialog.
 * @returns The state of the form.
 */
export function useGiveAccessForm(props: IGiveAccessDialogProps): IGiveAccessForm {
  const { folder, grants, onOpenChange } = props;
  const t = useSecretsText();
  const give = useGiveAccess(folder.id);
  const [right, setRight] = useState<ISecretRight>("list");
  const [chosen, setSelected] = useState<ReadonlyMap<string, IPrincipalReference>>(new Map());
  const [isIncludingSubteams, setIsIncludingSubteams] = useState(false);
  const types: readonly IPrincipalReference["type"][] = right === "reveal" ? PEOPLE_TYPES : PRINCIPAL_TYPES;
  const given = grants.filter((grant) => grant.right === right && grant.path === folder.attributes.path);
  const excluded = new Set(given.map(({ principal }) => principalKey(principal)));
  const selected = new Map(
    [...chosen].filter(([key, { type }]) => types.includes(type) && !excluded.has(key)),
  );
  const handleGiven = (): void => {
    toast(t.fixed("accessGiveDone"), { variant: "success" });
    onOpenChange(false);
  };
  return {
    right,
    setRight,
    types,
    selected,
    setSelected,
    excluded,
    hasTeams: [...selected.values()].some(({ type }) => type === "teams"),
    isIncludingSubteams,
    setIsIncludingSubteams,
    isPending: give.isPending,
    error: give.error,
    handleSubmit: (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const principals = [...selected.values()];
      if (principals.length === 0 || give.isPending) return;
      give.mutate({ right, principals, isIncludingSubteams }, { onSuccess: handleGiven });
    },
  };
}
