import type { ILocalModule } from "@fundusstack/platform-sdk";
import { Badge, Code, type IDataTableColumn } from "@fundusstack/module-sdk/components";
import { useRegistryText } from "./useRegistryText.ts";

/**
 * The columns of the user's local modules: the slug, the address and
 * whether it is on.
 *
 * @returns The columns.
 */
export function useLocalModuleColumns(): IDataTableColumn<ILocalModule>[] {
  const t = useRegistryText();
  return [
    { id: "slug", header: t("columnSlug"), cell: (module) => <Code>{module.slug}</Code> },
    { id: "url", header: t("localModulesColumnUrl"), cell: (module) => <Code>{module.url}</Code> },
    {
      id: "state",
      header: t("columnStatus"),
      cell: (module) =>
        module.isEnabled === false ? (
          <Badge tone="neutral" hasDot>
            {t("modulesStateOff")}
          </Badge>
        ) : (
          <Badge tone="success" hasDot>
            {t("modulesStateActive")}
          </Badge>
        ),
    },
  ];
}
