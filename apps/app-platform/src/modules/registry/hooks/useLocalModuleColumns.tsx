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
    { id: "slug", header: t.fixed("columnSlug"), cell: (module) => <Code>{module.slug}</Code> },
    { id: "url", header: t.fixed("localModulesColumnUrl"), cell: (module) => <Code>{module.url}</Code> },
    {
      id: "state",
      header: t.fixed("columnStatus"),
      cell: (module) =>
        module.isEnabled === false ? (
          <Badge tone="neutral" hasDot>
            {t.fixed("modulesStateOff")}
          </Badge>
        ) : (
          <Badge tone="success" hasDot>
            {t.fixed("modulesStateActive")}
          </Badge>
        ),
    },
  ];
}
