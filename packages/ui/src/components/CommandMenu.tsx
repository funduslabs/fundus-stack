import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import { useRef, useState, type JSX } from "react";
import {
  CommandDialog,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "./Command.tsx";
import { Kbd, KbdShortcut } from "./Kbd.tsx";
import { NavigationIcon } from "./NavigationIcon.tsx";
import { Spinner } from "./Spinner.tsx";

/** One entry of a command menu: a page to go to, an object to open or an action to run. */
export interface CommandMenuItem {
  /** Unique within the menu. */
  readonly id: string;
  readonly label: string;
  /** Secondary text after the label, e.g. an email address or the product of a page. */
  readonly description?: string;
  /** A name of the icon set (`NavigationIcon`); an unknown name shows a neutral circle. */
  readonly icon?: string;
  /** Further words the search matches when typed in full, e.g. `["add", "new"]`. */
  readonly keywords?: readonly string[];
  /** Keys shown at the end of the item, e.g. `["G", "U"]`. Display only. */
  readonly shortcut?: readonly string[];
  /** Runs once the menu has closed and given focus back. */
  readonly onSelect: () => void;
}

/** Items under one heading, e.g. "Go to" or "Users". */
export interface CommandMenuGroup {
  /** Unique within the menu. */
  readonly id: string;
  readonly heading: string;
  readonly items: readonly CommandMenuItem[];
  /**
   * Whether the menu filters the items by the search (default). `false`
   * for items that already match it, e.g. the results of a server search.
   */
  readonly shouldFilter?: boolean;
}

export interface CommandMenuProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  /** In this order; groups without a matching item are left out. */
  readonly groups: readonly CommandMenuGroup[];
  /** The search, when the app controls it (e.g. to search a server); cleared on close. */
  readonly search?: string;
  readonly onSearchChange?: (search: string) => void;
  /** Further items are being searched for: shows "Searching…" instead of "No results.". */
  readonly loading?: boolean;
  /** The search field's placeholder, e.g. what can be searched; "Search or type a command…" in the page's language by default. */
  readonly placeholder?: string;
}

/**
 * A command palette, usually opened with ⌘K or Ctrl+K
 * (`useCommandMenuShortcut`): a search over grouped items that go to a
 * page, open an object or run an action. Arrow keys, Home and End move,
 * Enter selects, Escape closes. Flat like every panel: a hairline, no shadow.
 */
export function CommandMenu({
  open,
  onOpenChange,
  groups,
  search: controlledSearch,
  onSearchChange,
  loading = false,
  placeholder,
}: CommandMenuProps): JSX.Element {
  const t = useUiTranslation();
  const [ownSearch, setOwnSearch] = useState("");
  const search = controlledSearch ?? ownSearch;
  // The item chosen, run once the menu has closed so focus is back where it was.
  const chosen = useRef<CommandMenuItem | undefined>(undefined);
  const changeSearch = (next: string) => {
    setOwnSearch(next);
    onSearchChange?.(next);
  };
  const changeOpen = (next: boolean) => {
    if (!next) changeSearch("");
    onOpenChange(next);
  };
  const visible = groups
    .map((group) => ({
      ...group,
      items: group.shouldFilter === false ? group.items : group.items.filter((item) => matches(item, search)),
    }))
    .filter((group) => group.items.length > 0);
  const isEmpty = visible.length === 0 && !loading;
  return (
    <CommandDialog
      title={t("commandMenu.title")}
      open={open}
      onOpenChange={changeOpen}
      commandProps={{ shouldFilter: false, loop: true, vimBindings: false }}
      contentProps={{
        className: "shadow-none",
        onCloseAutoFocus: () => {
          const item = chosen.current;
          chosen.current = undefined;
          // After the dialog has given focus back, so a dialog the item opens returns it there.
          if (item !== undefined) setTimeout(item.onSelect, 0);
        },
      }}
      footer={<CommandMenuFooter loading={loading} isEmpty={isEmpty} />}
    >
      <CommandInput
        placeholder={placeholder ?? t("commandMenu.placeholder")}
        value={search}
        onValueChange={changeSearch}
      />
      <CommandList className={isEmpty ? "hidden" : undefined}>
        {visible.map((group) => (
          <CommandGroup key={group.id} heading={group.heading}>
            {group.items.map((item) => (
              <CommandItem
                key={item.id}
                value={item.id}
                onSelect={() => {
                  chosen.current = item;
                  changeOpen(false);
                }}
              >
                {item.icon !== undefined && <NavigationIcon name={item.icon} />}
                <span className="truncate">{item.label}</span>
                {item.description !== undefined && (
                  <span className="min-w-0 truncate text-fg-muted">{item.description}</span>
                )}
                {item.shortcut !== undefined && (
                  <CommandShortcut>
                    <KbdShortcut keys={item.shortcut} />
                  </CommandShortcut>
                )}
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
      {/* Outside the list: a listbox may only contain options. */}
      {isEmpty && (
        <p className="px-4 pt-6 pb-8 text-center text-base text-fg-muted">{t("commandMenu.empty")}</p>
      )}
    </CommandDialog>
  );
}

/** Keyboard hints, and a status that screen readers announce: searching, or nothing found. */
function CommandMenuFooter({ loading, isEmpty }: { loading: boolean; isEmpty: boolean }) {
  const t = useUiTranslation();
  return (
    <>
      <span className="hidden items-center gap-1 sm:flex">
        <Kbd>{t("commandMenu.keyUp")}</Kbd>
        <Kbd>{t("commandMenu.keyDown")}</Kbd> {t("commandMenu.navigate")}
      </span>
      <span className="hidden items-center gap-1 sm:flex">
        <Kbd>{t("commandMenu.keyEnter")}</Kbd> {t("commandMenu.select")}
      </span>
      <output className="ml-auto flex items-center gap-1.5">
        {loading && (
          <>
            <Spinner /> {t("commandMenu.searching")}
          </>
        )}
        {isEmpty && <span className="sr-only">{t("commandMenu.empty")}</span>}
      </output>
      <span className="flex items-center gap-1">
        <Kbd>{t("commandMenu.keyEscape")}</Kbd> {t("commandMenu.close")}
      </span>
    </>
  );
}

/** Text without case and diacritics, so "rolle" finds "Rollé". */
function normalized(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

/** The words of a text, normalized: "Rollé access" → `["rolle", "access"]`. */
function wordsOf(text: string): string[] {
  return normalized(text)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

/**
 * Whether every word of the search starts a word of the item's label or
 * description, or is one of its keywords: "inv" finds "Invite user", "add"
 * finds an item with the keyword "add", "ad" does not.
 */
function matches(item: CommandMenuItem, search: string): boolean {
  const words = wordsOf(`${item.label} ${item.description ?? ""}`);
  const keywords = new Set((item.keywords ?? []).flatMap(wordsOf));
  return wordsOf(search).every(
    (typed) => keywords.has(typed) || words.some((word) => word.startsWith(typed)),
  );
}
