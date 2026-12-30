import type { JSX } from "react";
import { useChosenCommand } from "../hooks/useChosenCommand.ts";
import { useSearchState } from "../hooks/useSearchState.ts";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { ICommandMenuEntryProps } from "../interfaces/ICommandMenuEntryProps.ts";
import type { ICommandMenuFooterProps } from "../interfaces/ICommandMenuFooterProps.ts";
import type { ICommandMenuItem } from "../interfaces/ICommandMenuItem.ts";
import type { ICommandMenuProps } from "../interfaces/ICommandMenuProps.ts";
import type { ICommandMenuResultsProps } from "../interfaces/ICommandMenuResultsProps.ts";
import { visibleCommandGroups } from "../services/visibleCommandGroups.ts";
import { CommandGroup, CommandInput, CommandItem, CommandList, CommandShortcut } from "./Command.tsx";
import { CommandDialog } from "./CommandDialog.tsx";
import { Kbd, KbdShortcut } from "./Kbd.tsx";
import { NavigationIcon } from "./NavigationIcon.tsx";
import { ListSkeleton } from "./ListSkeleton.tsx";

/** One item in the list of a `CommandMenu`. */
function CommandMenuEntry({ item, onChoose }: ICommandMenuEntryProps): JSX.Element {
  function handleSelect(): void {
    onChoose(item);
  }
  return (
    <CommandItem value={item.id} onSelect={handleSelect}>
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
  );
}

/** The groups of a `CommandMenu`, placeholders of results on their way, or the note that nothing matches. */
function CommandMenuResults({ groups, isEmpty, isLoading, onChoose }: ICommandMenuResultsProps): JSX.Element {
  const t = useUiTranslation();
  return (
    <>
      <CommandList className={groups.length === 0 ? "hidden" : undefined}>
        {groups.map((group) => (
          <CommandGroup key={group.id} heading={group.heading}>
            {group.items.map((item) => (
              <CommandMenuEntry key={item.id} item={item} onChoose={onChoose} />
            ))}
          </CommandGroup>
        ))}
      </CommandList>
      {/* Outside the list: a listbox may only contain options. */}
      {isLoading && <ListSkeleton count={3} className="p-2" rowClassName="h-9 px-2.5" />}
      {isEmpty && (
        <p className="px-4 pt-6 pb-8 text-center text-base text-fg-muted">{t.fixed("commandMenu.empty")}</p>
      )}
    </>
  );
}

/** Keyboard hints, and a status that screen readers announce: searching, or nothing found. */
function CommandMenuFooter({ isLoading, isEmpty }: ICommandMenuFooterProps): JSX.Element {
  const t = useUiTranslation();
  return (
    <>
      <span className="hidden items-center gap-1 sm:flex">
        <Kbd>{t.fixed("commandMenu.keyUp")}</Kbd>
        <Kbd>{t.fixed("commandMenu.keyDown")}</Kbd> {t.fixed("commandMenu.navigate")}
      </span>
      <span className="hidden items-center gap-1 sm:flex">
        <Kbd>{t.fixed("commandMenu.keyEnter")}</Kbd> {t.fixed("commandMenu.select")}
      </span>
      <output className="ml-auto flex items-center gap-1.5">
        {isLoading && t.fixed("commandMenu.searching")}
        {isEmpty && <span className="sr-only">{t.fixed("commandMenu.empty")}</span>}
      </output>
      <span className="flex items-center gap-1">
        <Kbd>{t.fixed("commandMenu.keyEscape")}</Kbd> {t.fixed("commandMenu.close")}
      </span>
    </>
  );
}

/**
 * A command palette, usually opened with ⌘K or Ctrl+K
 * (`useCommandMenuShortcut`): a search over grouped items that go to a
 * page, open an object or run an action. Arrow keys, Home and End move,
 * Enter selects, Escape closes. Flat like every panel: a hairline, no shadow.
 *
 * @param props See {@link ICommandMenuProps}.
 * @returns The palette in a dialog.
 */
export function CommandMenu(props: ICommandMenuProps): JSX.Element {
  const { open, onOpenChange, isLoading = false } = props;
  const t = useUiTranslation();
  const [search, setSearch] = useSearchState(props.search, props.onSearchChange);
  const [rememberChosen, runChosen] = useChosenCommand();
  const visible = visibleCommandGroups(props.groups, search);
  const isEmpty = visible.length === 0 && !isLoading;
  function handleSearchChange(next: string): void {
    setSearch(next);
  }
  function handleOpenChange(isNowOpen: boolean): void {
    if (!isNowOpen) handleSearchChange("");
    onOpenChange(isNowOpen);
  }
  function handleCloseAutoFocus(): void {
    runChosen();
  }
  function handleChoose(item: ICommandMenuItem): void {
    rememberChosen(item);
    handleOpenChange(false);
  }
  return (
    <CommandDialog
      title={t("commandMenu.title")}
      open={open}
      onOpenChange={handleOpenChange}
      commandProps={{ shouldFilter: false, loop: true, vimBindings: false }}
      contentProps={{ className: "shadow-none", onCloseAutoFocus: handleCloseAutoFocus }}
      footer={<CommandMenuFooter isLoading={isLoading} isEmpty={isEmpty} />}
    >
      <CommandInput
        placeholder={props.placeholder ?? t("commandMenu.placeholder")}
        value={search}
        onValueChange={handleSearchChange}
      />
      <CommandMenuResults groups={visible} isEmpty={isEmpty} isLoading={isLoading} onChoose={handleChoose} />
    </CommandDialog>
  );
}
