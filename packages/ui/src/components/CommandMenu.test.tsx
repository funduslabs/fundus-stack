import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ICommandMenuGroup } from "../interfaces/ICommandMenuGroup.ts";
import { CommandMenu } from "./CommandMenu.tsx";
import {
  commandMenuShortcutKeys,
  CommandMenuTrigger,
  useCommandMenuShortcut,
} from "./CommandMenuTrigger.tsx";

afterEach(cleanup);

const selected = () => screen.getByRole("option", { selected: true }).textContent;

const options = () => screen.queryAllByRole("option").map((option) => option.textContent);

function groups(onSelect = vi.fn<() => void>()): ICommandMenuGroup[] {
  return [
    {
      id: "actions",
      heading: "Actions",
      items: [{ id: "invite", label: "Invite user", icon: "user", keywords: ["add"], onSelect }],
    },
    {
      id: "pages",
      heading: "Go to",
      items: [
        { id: "users", label: "Users", icon: "users", onSelect: vi.fn<() => void>() },
        { id: "roles", label: "Rollé", description: "Access", onSelect: vi.fn<() => void>() },
      ],
    },
  ];
}

/** A menu that owns its open state, as an app would. */
function Menu(props: { groups: ICommandMenuGroup[]; loading?: boolean; initiallyOpen?: boolean }) {
  const [isOpen, setOpen] = useState(props.initiallyOpen ?? true);
  useCommandMenuShortcut(() => setOpen((isCurrent) => !isCurrent));
  return (
    <>
      <CommandMenuTrigger label="Search" onClick={() => setOpen(true)} />
      <CommandMenu
        open={isOpen}
        onOpenChange={setOpen}
        groups={props.groups}
        isLoading={props.loading ?? false}
      />
    </>
  );
}

describe("CommandMenu", () => {
  it("lists the groups under their headings, named by its title", () => {
    render(<Menu groups={groups()} />);
    expect(screen.getByRole("dialog", { name: "Command menu" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "Actions" })).toBeTruthy();
    expect(options()).toEqual(["Invite user", "Users", "RolléAccess"]);
  });

  it("filters by the starts of words in label and description and by whole keywords, ignoring case and diacritics", () => {
    render(<Menu groups={groups()} />);
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "ROLLE acc" } });
    expect(options()).toEqual(["RolléAccess"]);
    fireEvent.change(input, { target: { value: "add" } });
    expect(options()).toEqual(["Invite user"]);
    expect(screen.queryByRole("group", { name: "Go to" })).toBeNull();
    // Neither the start of a keyword nor the middle of a word.
    fireEvent.change(input, { target: { value: "ad" } });
    expect(screen.queryByRole("option")).toBeNull();
    fireEvent.change(input, { target: { value: "ser" } });
    expect(screen.queryByRole("option")).toBeNull();
    fireEvent.change(input, { target: { value: "inv" } });
    expect(options()).toEqual(["Invite user"]);
    fireEvent.change(input, { target: { value: "xyz" } });
    expect(screen.getAllByText("No results.")).toHaveLength(2);
  });

  it("shows items of groups that do not filter as they are", () => {
    const found: ICommandMenuGroup = {
      id: "users",
      heading: "Users",
      shouldFilter: false,
      items: [{ id: "usr_1", label: "Ada", description: "ada@acme.example", onSelect: vi.fn<() => void>() }],
    };
    render(<Menu groups={[...groups(), found]} />);
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "lovelace" } });
    expect(options()).toEqual(["Adaada@acme.example"]);
  });

  it("says it is searching instead of finding nothing while loading", () => {
    render(<Menu groups={groups()} loading />);
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "xyz" } });
    expect(screen.queryByText("No results.")).toBeNull();
    expect(screen.getByRole("status").textContent).toContain("Searching…");
  });

  it("closes, clears the search and then runs the item chosen with the keyboard", async () => {
    const onSelect = vi.fn<() => void>();
    render(<Menu groups={groups(onSelect)} />);
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "invite" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(screen.queryByRole("dialog")).toBeNull();
    await waitFor(() => expect(onSelect).toHaveBeenCalledTimes(1));
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    expect((screen.getByRole("combobox") as HTMLInputElement).value).toBe("");
  });

  it("moves the selection with the arrow keys, wrapping around", () => {
    render(<Menu groups={groups()} />);
    const input = screen.getByRole("combobox");
    expect(selected()).toBe("Invite user");
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(selected()).toBe("Users");
    fireEvent.keyDown(input, { key: "ArrowUp" });
    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(selected()).toBe("RolléAccess");
  });
});

describe("useCommandMenuShortcut", () => {
  it("toggles the menu with Ctrl+K and ⌘K, but not with other keys", () => {
    render(<Menu groups={groups()} initiallyOpen={false} />);
    act(() => void fireEvent.keyDown(document, { key: "k", ctrlKey: true }));
    expect(screen.getByRole("dialog")).toBeTruthy();
    act(() => void fireEvent.keyDown(screen.getByRole("combobox"), { key: "k", metaKey: true }));
    expect(screen.queryByRole("dialog")).toBeNull();
    act(() => void fireEvent.keyDown(document, { key: "k" }));
    act(() => void fireEvent.keyDown(document, { key: "k", ctrlKey: true, shiftKey: true }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("CommandMenuTrigger", () => {
  it("names the button by its label, announces the dialog and shows the platform's keys", () => {
    render(<CommandMenuTrigger label="Search or run a command" />);
    const button = screen.getByRole("button", { name: "Search or run a command" });
    expect(button.getAttribute("aria-haspopup")).toBe("dialog");
    expect(button.getAttribute("aria-keyshortcuts")).toMatch(/^(Meta|Control)\+K$/u);
    expect(commandMenuShortcutKeys()).toContain("K");
    // The keys are drawn as generated content, so the button's text is only its label (WCAG 2.5.3).
    const keys = [...button.querySelectorAll("[data-key]")].map((key) => key.getAttribute("data-key"));
    expect(keys).toEqual(commandMenuShortcutKeys());
    expect(button.textContent).toBe("Search or run a command");
  });
});
