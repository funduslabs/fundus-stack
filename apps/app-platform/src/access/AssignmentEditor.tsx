import {
  Button,
  Combobox,
  Heading,
  type IComboboxOption,
  IconButton,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Text,
} from "@fundusstack/ui";
import { Plus, X } from "lucide-react";
import { useState } from "react";

/** A role or permission a principal holds directly, as the editor lists it. */
interface AssignedItem {
  readonly id: string;
  readonly label: string;
  readonly description?: string;
}

/** The texts of an `AssignmentEditor`, in the page's language. */
export interface AssignmentEditorLabels {
  /** The table's caption and the heading above it: `Roles`. */
  readonly title: string;
  readonly name: string;
  readonly empty: string;
  readonly add: string;
  /** Accessible name of the picker: `Role to add`. */
  readonly select: string;
  readonly placeholder: string;
  readonly search: string;
  readonly noResults: string;
  readonly remove: (name: string) => string;
}

export interface AssignmentEditorProps {
  readonly items: readonly AssignedItem[];
  /** What can be added: everything not assigned yet. */
  readonly options: readonly IComboboxOption[];
  /** Shows the picker and the remove buttons; the API decides either way. */
  readonly canManage: boolean;
  /** While a change is sent; the controls wait. */
  readonly busy: boolean;
  readonly labels: AssignmentEditorLabels;
  readonly onAdd: (id: string) => void;
  readonly onRemove: (item: AssignedItem) => void;
}

/**
 * The roles or permissions given to a principal directly, with a picker to
 * add one and a button to take each away. Used for service accounts; the
 * screens of users and teams can use it as well.
 */
export function AssignmentEditor({
  items,
  options,
  canManage,
  busy,
  labels,
  onAdd,
  onRemove,
}: AssignmentEditorProps) {
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-3">
      <Heading level={3} size="sm">
        {labels.title}
      </Heading>
      {items.length === 0 ? (
        <Text tone="muted">{labels.empty}</Text>
      ) : (
        <Table>
          <TableCaption className="sr-only">{labels.title}</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>{labels.name}</TableHead>
              {canManage && <TableHead className="w-12" aria-hidden="true" />}
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <span className="flex flex-col">
                    <span className="font-medium">{item.label}</span>
                    <span className="font-mono text-xs text-fg-muted">{item.id}</span>
                  </span>
                </TableCell>
                {canManage && (
                  <TableCell className="text-end">
                    <IconButton
                      label={labels.remove(item.label)}
                      icon={<X />}
                      variant="danger-ghost"
                      size="sm"
                      disabled={busy}
                      onClick={() => onRemove(item)}
                    />
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {canManage && (
        <form
          className="flex flex-wrap items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (selected === null) return;
            onAdd(selected);
            setSelected(null);
          }}
        >
          <Combobox
            aria-label={labels.select}
            className="w-72"
            size="sm"
            options={options}
            value={selected}
            onValueChange={setSelected}
            placeholder={labels.placeholder}
            searchPlaceholder={labels.search}
            emptyText={labels.noResults}
          />
          <Button type="submit" size="sm" disabled={selected === null || busy}>
            <Plus /> {labels.add}
          </Button>
        </form>
      )}
    </div>
  );
}
