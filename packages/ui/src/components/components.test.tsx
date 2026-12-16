import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, assert, describe, expect, it, vi } from "vitest";
import type { IDataTableColumn } from "../interfaces/IDataTableColumn.ts";
import type { IDataTableSort } from "../interfaces/IDataTableSort.ts";
import { cn } from "../services/cn.ts";
import { Button } from "./Button.tsx";
import { CopyButton } from "./CopyButton.tsx";
import { DataTable } from "./DataTable.tsx";
import { DataTableFilter } from "./DataTableFilter.tsx";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./DropdownMenu.tsx";
import { Field } from "./Field.tsx";
import { FlipText } from "./FlipText.tsx";
import { Input } from "./Input.tsx";
import { isNavigationIconName } from "../services/isNavigationIconName.ts";
import { NavigationIcon } from "./NavigationIcon.tsx";
import { Pagination } from "./Pagination.tsx";
import { SidebarStack } from "./Sidebar.tsx";
import { Switch } from "./Switch.tsx";

// The texts the tests render. Policy 07 § 7.15 (1) keeps literals out of JSX in tests as well.
const SAVE = "Save";
const ACT = "Act";
const PRODUCTS = "Products";
const ORGANIZATION = "Organization";
const PRODUCT = "Product";
const NOTES = "Notes";

afterEach(cleanup);

describe("cn", () => {
  it("lets later classes win, including custom tokens", () => {
    expect(cn("px-2 text-fg", "px-4 text-fg-muted")).toBe("px-4 text-fg-muted");
    expect(cn("shadow-raised", "shadow-pressed")).toBe("shadow-pressed");
    expect(cn("text-base text-fg", "text-sm")).toBe("text-fg text-sm");
  });
});

describe("Button", () => {
  it("is disabled and busy while loading", () => {
    render(<Button isLoading>{SAVE}</Button>);
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toHaveProperty("disabled", true);
    expect(button.getAttribute("aria-busy")).toBe("true");
  });

  it("defaults to type=button so it never submits forms by accident", () => {
    render(<Button>{SAVE}</Button>);
    expect(screen.getByRole("button").getAttribute("type")).toBe("button");
  });
});

describe("Field", () => {
  it("labels the control and wires description and error", () => {
    render(
      <Field label="Endpoint" description="HTTPS only" error="Invalid URL" required>
        <Input />
      </Field>,
    );
    const input = screen.getByLabelText(/Endpoint/);
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.hasAttribute("required")).toBe(true);
    const describedBy = (input.getAttribute("aria-describedby") ?? "").split(" ");
    const texts = describedBy.map((id) => document.getElementById(id)?.textContent);
    expect(texts).toEqual(["HTTPS only", "Invalid URL"]);
  });

  it("works for button-based controls such as Switch", () => {
    render(
      <Field label="Observe mode" orientation="horizontal">
        <Switch />
      </Field>,
    );
    const control = screen.getByRole("switch", { name: "Observe mode" });
    fireEvent.click(screen.getByText("Observe mode"));
    expect(control.getAttribute("aria-checked")).toBe("true");
  });
});

// Page buttons and ellipses (role queries skip the aria-hidden ellipses).
const pages = () => [...document.querySelectorAll("li")].map((item) => item.textContent).slice(1, -1);

describe("NavigationIcon", () => {
  it("renders an icon of the set by name, hidden from assistive technology", () => {
    const { container } = render(<NavigationIcon name="server" />);
    const icon = container.querySelector("svg");
    expect(icon?.getAttribute("data-icon")).toBe("server");
    expect(icon?.getAttribute("aria-hidden")).toBe("true");
  });

  it("falls back to a neutral icon for an unknown name", () => {
    const { container } = render(<NavigationIcon name="no-such-icon" />);
    expect(container.querySelector("svg")).not.toBeNull();
    expect(isNavigationIconName("no-such-icon")).toBe(false);
    expect(isNavigationIconName("toString")).toBe(false);
    expect(isNavigationIconName("book")).toBe(true);
  });
});

describe("Pagination", () => {
  it("shows all pages when there are few", () => {
    render(<Pagination page={2} pageCount={5} onPageChange={() => {}} />);
    expect(pages()).toEqual(["1", "2", "3", "4", "5"]);
  });

  it("collapses distant pages into ellipses", () => {
    render(<Pagination page={10} pageCount={20} onPageChange={() => {}} />);
    expect(pages()).toEqual(["1", "…", "9", "10", "11", "…", "20"]);
  });

  it("marks the current page and moves to neighbours", () => {
    const onPageChange = vi.fn<(page: number) => void>();
    render(<Pagination page={1} pageCount={3} onPageChange={onPageChange} />);
    expect(screen.getByRole("button", { name: "Page 1" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("button", { name: "Previous page" })).toHaveProperty("disabled", true);
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });
});

describe("DataTable", () => {
  interface Row {
    id: string;
    name: string;
  }
  const rows: Row[] = [
    { id: "a", name: "alpha" },
    { id: "b", name: "beta" },
  ];
  const columns: IDataTableColumn<Row>[] = [
    { id: "name", header: "Name", isSortable: true, cell: (row) => row.name },
  ];

  it("cycles sorting asc → desc → none", () => {
    const onSortChange = vi.fn<(sort: IDataTableSort | null) => void>();
    const { rerender } = render(
      <DataTable
        caption="Rows"
        columns={columns}
        rows={rows}
        getRowId={(row) => row.id}
        onSortChange={onSortChange}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Sort by Name" }));
    expect(onSortChange).toHaveBeenLastCalledWith({ columnId: "name", direction: "asc" });

    rerender(
      <DataTable
        caption="Rows"
        columns={columns}
        rows={rows}
        getRowId={(row) => row.id}
        sort={{ columnId: "name", direction: "asc" }}
        onSortChange={onSortChange}
      />,
    );
    expect(screen.getByRole("columnheader").getAttribute("aria-sort")).toBe("ascending");
    fireEvent.click(screen.getByRole("button", { name: "Sort by Name" }));
    expect(onSortChange).toHaveBeenLastCalledWith({ columnId: "name", direction: "desc" });
  });

  it("selects all rows and names row checkboxes after the row", () => {
    const onSelectedRowIdsChange = vi.fn<(ids: Set<string>) => void>();
    render(
      <DataTable
        caption="Rows"
        columns={columns}
        rows={rows}
        getRowId={(row) => row.id}
        getRowLabel={(row) => row.name}
        selectedRowIds={new Set(["a"])}
        onSelectedRowIdsChange={onSelectedRowIdsChange}
      />,
    );
    expect(screen.getByRole("checkbox", { name: "Select all rows" }).getAttribute("aria-checked")).toBe(
      "mixed",
    );
    expect(screen.getByRole("checkbox", { name: "Select alpha" }).getAttribute("aria-checked")).toBe("true");
    fireEvent.click(screen.getByRole("checkbox", { name: "Select all rows" }));
    expect(onSelectedRowIdsChange).toHaveBeenCalledWith(new Set(["a", "b"]));
  });

  it("opens a row on click, but not on a click on a control in it", () => {
    const onRowClick = vi.fn<(row: Row) => void>();
    render(
      <DataTable
        caption="Rows"
        columns={[
          ...columns,
          { id: "action", header: "Action", cell: () => <button type="button">{ACT}</button> },
        ]}
        rows={rows}
        getRowId={(row) => row.id}
        onRowClick={onRowClick}
      />,
    );
    fireEvent.click(screen.getByText("beta"));
    expect(onRowClick).toHaveBeenCalledWith(rows[1]);
    const [act] = screen.getAllByRole("button", { name: "Act" });
    assert.exists(act);
    fireEvent.click(act);
    expect(onRowClick).toHaveBeenCalledTimes(1);
  });

  it("shows the empty state", () => {
    render(
      <DataTable
        caption="Rows"
        columns={columns}
        rows={[]}
        getRowId={(row) => row.id}
        emptyState="Nothing here"
      />,
    );
    expect(screen.getByText("Nothing here")).toBeTruthy();
  });
});

describe("DataTableFilter", () => {
  const statuses = (value: string[], onValueChange: (value: string[]) => void) => ({
    id: "status",
    label: "Status",
    options: [
      { value: "active", label: "Active" },
      { value: "blocked", label: "Blocked" },
    ],
    value,
    onValueChange,
  });

  it("adds a picked value and keeps the menu open", async () => {
    const onValueChange = vi.fn<(value: string[]) => void>();
    render(<DataTableFilter groups={[statuses(["active"], onValueChange)]} />);
    fireEvent.keyDown(screen.getByRole("button", { name: "Filter" }), { key: "Enter" });
    fireEvent.click(await screen.findByRole("menuitemcheckbox", { name: "Blocked" }));
    expect(onValueChange).toHaveBeenCalledWith(["active", "blocked"]);
    expect(screen.getByRole("menu")).toBeTruthy();
  });

  it("shows a chip per filtering group that removes its filter", () => {
    const onValueChange = vi.fn<(value: string[]) => void>();
    render(<DataTableFilter groups={[statuses(["active", "blocked"], onValueChange)]} />);
    expect(screen.getByText("Active, Blocked")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Remove the filter Status" }));
    expect(onValueChange).toHaveBeenCalledWith([]);
  });
});

describe("CopyButton", () => {
  it("writes the value to the clipboard and confirms", async () => {
    const writeText = vi.fn<(text: string) => Promise<void>>(async () => {});
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    const onCopied = vi.fn<(value: string) => void>();
    render(<CopyButton value="srv_123" onCopied={onCopied} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy" }));
    });
    expect(writeText).toHaveBeenCalledWith("srv_123");
    expect(onCopied).toHaveBeenCalledWith("srv_123");
    expect(screen.getByRole("button", { name: "Copied" })).toBeTruthy();
  });
});

describe("SidebarStack", () => {
  it("slides the old level out and the new one in, in the direction of the change", () => {
    const { container, rerender } = render(<SidebarStack level={0}>{PRODUCTS}</SidebarStack>);
    const layers = () => [...container.querySelectorAll("[data-slot=sidebar-stack] > div")];
    expect(layers()).toHaveLength(1);
    rerender(<SidebarStack level={1}>{ORGANIZATION}</SidebarStack>);
    const [leaving, entering] = layers();
    expect(leaving?.textContent).toBe("Products");
    expect(leaving?.getAttribute("aria-hidden")).toBe("true");
    expect(leaving?.className).toContain("animate-stack-push-out");
    expect(entering?.className).toContain("animate-stack-push-in");
    // jsdom has no AnimationEvent, so React listens for the prefixed event.
    assert.exists(entering);
    fireEvent(entering, new Event("webkitAnimationEnd", { bubbles: true }));
    expect(layers()).toHaveLength(1);
    rerender(<SidebarStack level={0}>{PRODUCTS}</SidebarStack>);
    expect(layers()[0]?.className).toContain("animate-stack-pop-out");
  });
});

/** A menu with one item, for the focus tests. */
function Menu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>{PRODUCT}</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>{NOTES}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

describe("DropdownMenu", () => {
  it("hands focus back to its trigger when closed with the keyboard", async () => {
    render(<Menu />);
    const trigger = screen.getByRole("button", { name: "Product" });
    trigger.focus();
    fireEvent.keyDown(trigger, { key: "Enter" });
    const item = await screen.findByRole("menuitem", { name: "Notes" });
    fireEvent.keyDown(item, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    expect(document.activeElement).toBe(trigger);
  });

  it("does not, so the trigger shows no focus ring, when closed with the pointer", async () => {
    render(<Menu />);
    const trigger = screen.getByRole("button", { name: "Product" });
    trigger.focus();
    fireEvent.keyDown(trigger, { key: "Enter" });
    const item = await screen.findByRole("menuitem", { name: "Notes" });
    fireEvent.pointerDown(item);
    fireEvent.click(item);
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    expect(document.activeElement).not.toBe(trigger);
  });
});

/** The sides of a `FlipText`: the leaving one, if any, then the shown one. */
const layers = (container: HTMLElement) => [...container.querySelectorAll("[data-slot=flip-text] > span")];

describe("FlipText", () => {
  it("turns the old text away and the new one in, reading only the new one", () => {
    const { container, rerender } = render(<FlipText value="Notes" />);
    expect(container.textContent).toBe("Notes");
    rerender(<FlipText value="Connector" />);
    const [leaving, entering] = container.querySelectorAll("[data-slot=flip-text] > span");
    expect(leaving?.textContent).toBe("Notes");
    expect(leaving?.getAttribute("aria-hidden")).toBe("true");
    expect(leaving?.className).toContain("animate-flip-out");
    expect(entering?.className).toContain("animate-flip-in");
    // jsdom has no AnimationEvent, so React listens for the prefixed event.
    assert.exists(leaving);
    fireEvent(leaving, new Event("webkitAnimationEnd", { bubbles: true }));
    expect(container.textContent).toBe("Connector");
  });

  it("turns down from above to an earlier item of its list, and up from below to a later one", () => {
    const { container, rerender } = render(<FlipText value="Notes" order={2} />);
    rerender(<FlipText value="All products" order={0} />);
    expect(layers(container)[1]?.className).toContain("animate-flip-in-down");
    const [leaving] = layers(container);
    assert.exists(leaving);
    fireEvent(leaving, new Event("webkitAnimationEnd", { bubbles: true }));
    rerender(<FlipText value="Connector" order={1} />);
    expect(layers(container)[1]?.className).toContain("animate-flip-in");
    expect(layers(container)[1]?.className).not.toContain("down");
  });
});
