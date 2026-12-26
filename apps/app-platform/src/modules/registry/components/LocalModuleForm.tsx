import { Button, Field, Input } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useLocalModuleForm } from "../hooks/useLocalModuleForm.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { ILocalModuleFormProps } from "../interfaces/ILocalModuleFormProps.ts";

/**
 * Runs a module from the user's machine: a slug and the address of its
 * development server. A slug of a registered module replaces it, a new
 * slug adds a module, a slug the user has gets the new address. Refuses
 * every address the host would not load before it is sent.
 *
 * @param props The user's local modules.
 * @returns The form.
 */
export function LocalModuleForm({ modules }: ILocalModuleFormProps): JSX.Element {
  const t = useRegistryText();
  const { draft, setDraft, errors, isPending, handleSubmit } = useLocalModuleForm(modules);
  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="grid gap-4 sm:grid-cols-[1fr_1.5fr_auto] sm:items-start"
    >
      <Field label={t("slug")} description={t("localModulesSlugDescription")} error={errors.slug} required>
        <Input
          className="font-mono"
          autoComplete="off"
          spellCheck={false}
          value={draft.slug}
          onChange={(event) => setDraft({ ...draft, slug: event.target.value })}
        />
      </Field>
      <Field
        label={t("localModulesUrl")}
        description={t("localModulesUrlDescription")}
        error={errors.url}
        required
      >
        <Input
          className="font-mono"
          autoComplete="off"
          spellCheck={false}
          placeholder="http://localhost:3001"
          value={draft.url}
          onChange={(event) => setDraft({ ...draft, url: event.target.value })}
        />
      </Field>
      <Button type="submit" variant="primary" className="sm:mt-6" isLoading={isPending}>
        {t("localModulesRun")}
      </Button>
    </form>
  );
}
