import type { Permission } from "@fundusstack/platform-sdk";
import { Checkbox, Code, Field, Fieldset } from "@fundusstack/ui";
import { groupPermissions } from "./groupPermissions.ts";
import { useNamespaceName } from "./useNamespaceName.ts";

interface PermissionChecklistProps {
  readonly permissions: readonly Permission[];
  readonly selected: ReadonlySet<string>;
  readonly onSelectedChange: (selected: Set<string>) => void;
  /** Permissions shown checked and locked, e.g. those a role holds already. */
  readonly locked?: ReadonlySet<string>;
  readonly disabled?: boolean;
}

/**
 * The permissions of the organisation as checkboxes, one group per
 * namespace (the platform's first, then each product's), each with the
 * label and description of its manifest and its id.
 */
export function PermissionChecklist({
  permissions,
  selected,
  onSelectedChange,
  locked,
  disabled = false,
}: PermissionChecklistProps) {
  const namespaceName = useNamespaceName();
  return (
    <div className="flex flex-col gap-6">
      {groupPermissions(permissions).map(({ namespace, permissions: inNamespace }) => (
        <Fieldset key={namespace} legend={namespaceName(namespace)}>
          {inNamespace.map((permission) => {
            const isLocked = locked?.has(permission.id) === true;
            return (
              <Field
                key={permission.id}
                orientation="horizontal"
                label={permission.name ?? permission.id}
                description={
                  <>
                    {permission.description}
                    {/* The id on its own line, clear of the text above. */}
                    <span className={permission.description ? "mt-1.5 block" : "block"}>
                      <Code>{permission.id}</Code>
                    </span>
                  </>
                }
                disabled={disabled || isLocked}
              >
                <Checkbox
                  data-permission={permission.id}
                  checked={isLocked || selected.has(permission.id)}
                  onCheckedChange={(checked) => {
                    const next = new Set(selected);
                    if (checked === true) next.add(permission.id);
                    else next.delete(permission.id);
                    onSelectedChange(next);
                  }}
                />
              </Field>
            );
          })}
        </Fieldset>
      ))}
    </div>
  );
}
