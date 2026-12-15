import { useRef, useState, type JSX } from "react";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { ICommandMenuItem } from "../interfaces/ICommandMenuItem.ts";
import type { ICommandMenuProps } from "../interfaces/ICommandMenuProps.ts";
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
  isLoading = false,
  placeholder,
}: ICommandMenuProps): JSX.Element {
  const t = useUiTranslation();
  const [ownSearch, setOwnSearch] = useState("");
  const search = controlledSearch ?? ownSearch;
  // The item chosen, run once the menu has closed so focus is back where it was.
  const chosen = useRef<ICommandMenuItem | undefined>(undefined);
  const changeSearch = (next: string) => {
    setOwnSearch(next);
    onSearchChange?.(next);
  };
  const changeOpen = (isNext: boolean) => {
    if (!isNext) changeSearch("");
    onOpenChange(isNext);
  };
  const visible = groups
    .map((group) => ({
      ...group,
      items: group.shouldFilter === false ? group.items : group.items.filter((item) => matches(item, search)),
    }))
    .filter((group) => group.items.length > 0);
  const isEmpty = visible.length === 0 && !isLoading;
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
      footer={<CommandMenuFooter loading={isLoading} isEmpty={isEmpty} />}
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
function matches(item: ICommandMenuItem, search: string): boolean {
  const words = wordsOf(`${item.label} ${item.description ?? ""}`);
  const keywords = new Set((item.keywords ?? []).flatMap(wordsOf));
  return wordsOf(search).every(
    (typed) => keywords.has(typed) || words.some((word) => word.startsWith(typed)),
  );
}
