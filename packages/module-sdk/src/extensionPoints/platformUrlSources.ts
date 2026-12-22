import { z } from "zod";
import type { ILoadUrlSource } from "../interfaces/ILoadUrlSource.ts";
import type { IType } from "../interfaces/IType.ts";
import { localizedText } from "../schemas/localizedText.ts";
import { defineExtensionPoint } from "../services/defineExtensionPoint.ts";
import { type } from "../services/type.ts";

/**
 * Sources of addresses that people choose in a `UrlField`, wherever they
 * enter the URL of a customer's system. `title` names the source in the
 * field; `isClientCertificateRequired` says that its addresses accept only
 * callers with a client certificate.
 */
export const platformUrlSources: {
  readonly id: "platform.url-sources";
  readonly version: 1;
  readonly kind: "value";
  readonly isMultiple: true;
  readonly description: "Addresses to choose from wherever the URL of a customer's system is entered.";
  readonly meta: z.ZodObject<{
    title: typeof localizedText;
    isClientCertificateRequired: z.ZodOptional<z.ZodBoolean>;
  }>;
  readonly value: IType<ILoadUrlSource>;
} = defineExtensionPoint({
  id: "platform.url-sources",
  version: 1,
  kind: "value",
  isMultiple: true,
  description: "Addresses to choose from wherever the URL of a customer's system is entered.",
  meta: z.object({ title: localizedText, isClientCertificateRequired: z.boolean().optional() }),
  value: type<ILoadUrlSource>(),
});
