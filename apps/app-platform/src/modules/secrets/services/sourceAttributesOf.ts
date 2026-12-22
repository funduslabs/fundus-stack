import type { ISourceDraft } from "../interfaces/ISourceDraft.ts";

/**
 * What a form sends of a secret source, without the slug.
 *
 * @param draft What the form holds.
 * @returns The attributes.
 */
export function sourceAttributesOf(draft: ISourceDraft): {
  readonly name: string;
  readonly url: string;
  readonly isMtlsEnabled: boolean;
  readonly configurationUrl: string | null;
} {
  const configurationUrl = draft.configurationUrl.trim();
  return {
    name: draft.name.trim(),
    url: draft.url.trim(),
    isMtlsEnabled: draft.isMtlsEnabled,
    configurationUrl: configurationUrl === "" ? null : configurationUrl,
  };
}
