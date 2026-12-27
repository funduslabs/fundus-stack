import type { Locator, Page } from "playwright/test";
import { expect, openStory, storyArgCalls, test, updateStoryArgs } from "@fundusstack/module-sdk/playwright";

/** Holds every CSS animation at its start, so a test sees both sides of a transition. */
async function holdAnimations(page: Page): Promise<void> {
  await page.addStyleTag({ content: "*, *::before, *::after { animation-play-state: paused !important; }" });
}

/** Lets every running CSS animation end, as if its time had passed. */
async function finishAnimations(page: Page): Promise<void> {
  await page.evaluate(() => {
    for (const animation of document.getAnimations()) animation.finish();
  });
}

test.describe("Button", () => {
  test("is disabled and busy while loading", async ({ page }) => {
    await openStory(page, "components-button--loading");
    const button = page.getByRole("button", { name: "Saving" });
    await expect(button).toBeDisabled();
    await expect(button).toHaveAttribute("aria-busy", "true");
  });

  test("is of type button, so it never submits a form by accident", async ({ page }) => {
    await openStory(page, "components-button--primary");
    await expect(page.getByRole("button", { name: "Create policy" })).toHaveAttribute("type", "button");
  });
});

test("the header of a table below a toolbar does not cover its rows on narrow screens", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await openStory(page, "data-display-datatabletoolbar--above-table");
  const table = page.getByRole("table", { name: "Servers" });
  const header = await table.locator("[data-slot=table-header]").boundingBox();
  const row = await table.getByRole("row").nth(1).boundingBox();
  expect(header === null ? 0 : header.y + header.height).toBeLessThanOrEqual((row?.y ?? 0) + 1);
});

test("a table's cells keep space above and below their lines, and a row with one line stays low", async ({
  page,
}) => {
  await openStory(page, "data-display-table--with-several-lines");
  const rows = await page.locator("[data-slot=table-body] tr").evaluateAll((all) =>
    all.map((row) => {
      const text = document.createRange();
      text.selectNodeContents(row.querySelector("td")!);
      return { height: row.getBoundingClientRect().height, text: text.getBoundingClientRect().height };
    }),
  );

  expect(rows).toHaveLength(3);
  expect(rows[0]!.height).toBeLessThanOrEqual(49);
  for (const row of rows) expect(row.height - row.text).toBeGreaterThanOrEqual(14);
});

test.describe("rows with more than fits on a phone", () => {
  /** The rows of the story and what each holds, in order. */
  const rows = {
    "page-header": ["Export as JSON", "Export as OCSF", "Changes of the settings", "Requests"],
    "page-section": ["Open the kill switches", "Open the servers", "Stop"],
    "segmented-control": ["Last hour", "Last 24 hours", "Last 7 days", "Last 30 days", "Custom"],
    "tabs-list": ["Overview", "Tools", "Credentials", "Virtual servers", "Activity"],
  };

  /** The places of the row's buttons, choices or tabs. */
  async function placesOf(page: Page, row: string, names: readonly string[]) {
    return Promise.all(
      names.map(async (name) => {
        const item = page.locator(`[data-slot=${row}] button`).filter({ hasText: name }).first();
        return (await item.boundingBox())!;
      }),
    );
  }

  test("go onto further rows, in the same order, with nothing beyond the window", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await openStory(page, "layouts-page--with-long-rows");

    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    for (const [row, names] of Object.entries(rows)) {
      const places = await placesOf(page, row, names);
      for (const { x, width } of places) expect(x + width).toBeLessThanOrEqual(390);
      const order = places.map(({ x, y }) => Math.round(y) * 1000 + x);
      expect(order).toEqual(order.toSorted((left, right) => left - right));
      expect(places.at(-1)!.y).toBeGreaterThan(places[0]!.y);
    }
  });

  test("stay in one row on a wide screen", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await openStory(page, "layouts-page--with-long-rows");

    for (const [row, names] of Object.entries(rows))
      expect(new Set((await placesOf(page, row, names)).map(({ y }) => Math.round(y))).size).toBe(1);
    expect((await page.locator("[data-slot=segmented-control]").boundingBox())?.height).toBe(36);
  });

  test("keep the keyboard: the arrow keys go through the choices and tabs across rows", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await openStory(page, "layouts-page--with-long-rows");

    await page.getByRole("radio", { name: "Last 7 days" }).focus();
    for (const name of ["Last 30 days", "Custom", "Last hour"]) {
      await page.keyboard.press("ArrowRight");
      await expect(page.getByRole("radio", { name })).toBeFocused();
    }
    await page.getByRole("tab", { name: "Overview" }).focus();
    for (const name of ["Tools", "Credentials", "Virtual servers", "Activity"]) {
      await page.keyboard.press("ArrowRight");
      await expect(page.getByRole("tab", { name })).toBeFocused();
    }
  });
});

test.describe("Field", () => {
  test("labels the control and describes it by its description", async ({ page }) => {
    await openStory(page, "forms-field--with-description");
    const input = page.getByRole("textbox", { name: /^Server name/u });
    await expect(input).toHaveAttribute("required");
    await expect(input).toHaveAccessibleDescription(
      "Shown to users in tool approvals. Lowercase letters, digits and dashes.",
    );
  });

  test("marks the control invalid and describes it by its error", async ({ page }) => {
    await openStory(page, "forms-field--with-error");
    const input = page.getByRole("textbox", { name: "Endpoint URL" });
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(input).toHaveAccessibleDescription("Enter a URL starting with https://");
  });

  test("works for button-based controls such as Switch", async ({ page }) => {
    await openStory(page, "forms-field--setting-row");
    const control = page.getByRole("switch", { name: "Observe mode" });
    await expect(control).not.toBeChecked();
    await page.getByText("Observe mode", { exact: true }).click();
    await expect(control).toBeChecked();
  });
});

test.describe("NavigationIcon", () => {
  test("renders an icon of the set by name, hidden from assistive technology", async ({ page }) => {
    await openStory(page, "components-navigationicon--default");
    const icon = page.locator("#storybook-root svg");
    await expect(icon).toHaveAttribute("data-icon", /.+/u);
    await expect(icon).toHaveAttribute("aria-hidden", "true");
  });

  test("falls back to a neutral icon for an unknown name", async ({ page }) => {
    await openStory(page, "components-navigationicon--unknown-name");
    await expect(page.locator("#storybook-root svg")).toHaveCount(1);
  });
});

test.describe("Pagination", () => {
  /** The pages and gaps of the pagination, without its previous and next buttons. */
  const pages = (page: Page) =>
    page
      .getByRole("navigation")
      .locator("li")
      .filter({ hasNot: page.getByRole("button", { name: /(?:Previous|Next) page/u }) });

  test("shows all pages when there are few", async ({ page }) => {
    await openStory(page, "navigation-pagination--few-pages");
    await expect(pages(page)).toHaveText(["1", "2", "3", "4"]);
  });

  test("collapses distant pages into gaps", async ({ page }) => {
    await openStory(page, "navigation-pagination--many-pages");
    await expect(pages(page)).toHaveText(["1", "…", "9", "10", "11", "…", "20"]);
  });

  test("marks the current page and moves to its neighbours", async ({ page }) => {
    await openStory(page, "navigation-pagination--first-page");
    await expect(page.getByRole("button", { name: "Page 1" })).toHaveAttribute("aria-current", "page");
    await expect(page.getByRole("button", { name: "Previous page" })).toBeDisabled();
    await page.getByRole("button", { name: "Next page" }).click();
    await page.getByRole("button", { name: "Page 3" }).click();
    expect(await storyArgCalls(page, "onPageChange")).toEqual([[2], [3]]);
  });
});

test.describe("DataTable", () => {
  const story = "data-display-datatable--controlled";

  test("cycles sorting ascending, descending, none", async ({ page }) => {
    await openStory(page, story);
    const sortByName = page.getByRole("button", { name: "Sort by Name" });
    // Storybook clears the calls of a story's mocks whenever it renders the story again.
    await sortByName.click();
    expect(await storyArgCalls(page, "onSortChange")).toEqual([[{ columnId: "name", direction: "asc" }]]);
    await updateStoryArgs(page, { sort: { columnId: "name", direction: "asc" } });
    await expect(page.getByRole("columnheader", { name: "Sort by Name" })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );
    await sortByName.click();
    expect(await storyArgCalls(page, "onSortChange")).toEqual([[{ columnId: "name", direction: "desc" }]]);
    await updateStoryArgs(page, { sort: { columnId: "name", direction: "desc" } });
    await sortByName.click();
    expect(await storyArgCalls(page, "onSortChange")).toEqual([[null]]);
  });

  test("selects all rows and names the checkbox of a row after the row", async ({ page }) => {
    await openStory(page, story);
    const all = page.getByRole("checkbox", { name: "Select all rows" });
    await expect(all).toHaveAttribute("aria-checked", "mixed");
    await expect(page.getByRole("checkbox", { name: "Select github-production" })).toBeChecked();
    await expect(page.getByRole("checkbox", { name: "Select warehouse" })).not.toBeChecked();
    await all.click();
    expect(await storyArgCalls(page, "onSelectedRowIdsChange")).toEqual([[["srv_1", "srv_2"]]]);
  });

  test("opens a row on a click, but not on a click on a control in it", async ({ page }) => {
    await openStory(page, story);
    await page.getByText("warehouse", { exact: true }).click();
    await page.getByRole("button", { name: "Restart github-production" }).click();
    expect(await storyArgCalls(page, "onRowClick")).toEqual([[expect.objectContaining({ id: "srv_2" })]]);
  });

  test("shows the empty state", async ({ page }) => {
    await openStory(page, "data-display-datatable--empty");
    await expect(page.getByRole("table", { name: "MCP servers" })).toContainText("No servers yet");
  });
});

test.describe("DataTableFilter", () => {
  test("adds a picked value and keeps the menu open", async ({ page }) => {
    await openStory(page, "data-display-datatablefilter--interactive");
    await page.getByRole("button", { name: "Filter", exact: true }).press("Enter");
    await page.getByRole("menuitemcheckbox", { name: "Degraded" }).click();
    await expect(page.getByRole("menu")).toBeVisible();
    await expect(page.getByRole("menuitemcheckbox", { name: "Healthy" })).toBeChecked();
    await expect(page.getByRole("menuitemcheckbox", { name: "Degraded" })).toBeChecked();
  });

  test("shows a chip per filtering group that removes its filter", async ({ page }) => {
    await openStory(page, "data-display-datatablefilter--filtering");
    await expect(page.getByText("Healthy, Degraded")).toBeVisible();
    await openStory(page, "data-display-datatablefilter--interactive");
    await page.getByRole("button", { name: "Remove the filter Status" }).click();
    await expect(page.getByRole("button", { name: "Remove the filter Status" })).toHaveCount(0);
  });
});

test.describe("CopyButton", () => {
  test("writes the value to the clipboard and confirms", async ({ context, page }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await openStory(page, "components-copybutton--default");
    await page.getByRole("button", { name: "Copy server ID" }).click();
    await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("srv_01JD8Z6K4M2Q");
    expect(await storyArgCalls(page, "onCopied")).toEqual([["srv_01JD8Z6K4M2Q"]]);
  });
});

test.describe("SidebarStack", () => {
  /** The levels of the stack on screen: the leaving one, if any, then the shown one. */
  const layers = (page: Page) => page.locator("[data-slot=sidebar-stack] > div");

  test("slides the old level out and the new one in, in the direction of the change", async ({ page }) => {
    await openStory(page, "layouts-sidebar--stack");
    await holdAnimations(page);
    await page.getByRole("button", { name: "Settings" }).click();
    await expect(layers(page)).toHaveCount(2);
    await expect(layers(page).first()).toHaveAttribute("aria-hidden", "true");
    await expect(layers(page).first()).toHaveClass(/animate-stack-push-out/u);
    await expect(layers(page).last()).toHaveClass(/animate-stack-push-in/u);
    await finishAnimations(page);
    await expect(layers(page)).toHaveCount(1);
    await page.getByRole("button", { name: "Back" }).click();
    await expect(layers(page).first()).toHaveClass(/animate-stack-pop-out/u);
    await finishAnimations(page);
    await expect(layers(page)).toHaveCount(1);
    await expect(page.getByRole("link", { name: "Overview" })).toBeVisible();
  });
});

test.describe("DropdownMenu", () => {
  test("hands focus back to its trigger when closed with the keyboard", async ({ page }) => {
    await openStory(page, "overlays-dropdownmenu--default");
    const trigger = page.getByRole("button", { name: "Server actions" });
    await trigger.press("Enter");
    await page.getByRole("menuitem", { name: "Edit" }).press("Escape");
    await expect(page.getByRole("menu")).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  test("does not, so the trigger shows no focus ring, when closed with the pointer", async ({ page }) => {
    await openStory(page, "overlays-dropdownmenu--default");
    const trigger = page.getByRole("button", { name: "Server actions" });
    await trigger.press("Enter");
    await page.getByRole("menuitem", { name: "Edit" }).click();
    await expect(page.getByRole("menu")).toHaveCount(0);
    await expect(trigger).not.toBeFocused();
  });
});

test.describe("FlipText", () => {
  /** The sides of the `FlipText`: the leaving one, if any, then the shown one. */
  const sides = (page: Page) => page.locator("[data-slot=flip-text] > span");

  test("turns the old text away and the new one in, reading only the new one", async ({ page }) => {
    await openStory(page, "components-fliptext--turning");
    await holdAnimations(page);
    await page.getByRole("button", { name: "Next product" }).click();
    await expect(sides(page)).toHaveText(["Notes", "MCP Gateway"]);
    await expect(sides(page).first()).toHaveAttribute("aria-hidden", "true");
    await expect(sides(page).first()).toHaveClass(/animate-flip-out/u);
    await expect(sides(page).last()).toHaveClass(/animate-flip-in(?!-down)/u);
    await finishAnimations(page);
    await expect(sides(page)).toHaveText(["MCP Gateway"]);
  });

  test("turns down from above to an earlier item of its list", async ({ page }) => {
    await openStory(page, "components-fliptext--turning");
    await holdAnimations(page);
    await page.getByRole("button", { name: "Next product" }).click();
    await finishAnimations(page);
    await page.getByRole("button", { name: "Previous product" }).click();
    await expect(sides(page).last()).toHaveClass(/animate-flip-in-down/u);
  });
});

test.describe("AppShellTopBarItem", () => {
  test("shows a count up to 99, then 99+, and none for 0", async ({ page }) => {
    await openStory(page, "layouts-appshell-appshelltopbaritem--with-count");
    const item = page.getByRole("button", { name: "Notifications, 3 unread" });
    const count = item.locator('[data-slot="app-shell-top-bar-item-count"]');
    await expect(count).toHaveText("3");
    await updateStoryArgs(page, { count: 120 });
    await expect(count).toHaveText("99+");
    await updateStoryArgs(page, { count: 0 });
    await expect(count).toHaveCount(0);
  });
});

test.describe("UrlControl", () => {
  /** The list of addresses. */
  const addresses = (page: Page) => page.getByRole("combobox", { name: "URL" });

  test("is a plain URL input without a source", async ({ page }) => {
    await openStory(page, "forms-urlcontrol--without-source");
    await expect(page.getByRole("radiogroup")).toHaveCount(0);
    await page.getByRole("textbox", { name: "URL" }).fill("https://a.example.com");
    expect((await storyArgCalls(page, "onValueChange")).at(-1)).toEqual(["https://a.example.com"]);
  });

  test("switches to a source and reports the chosen address", async ({ page }) => {
    await openStory(page, "forms-urlcontrol--default");
    await page.getByRole("radio", { name: "Partner systems" }).click();
    expect(await storyArgCalls(page, "onSourceChange")).toEqual([["partners"]]);
    await addresses(page).click();
    await page.keyboard.type("hamburg");
    await page.keyboard.press("Enter");
    expect(await storyArgCalls(page, "onAddressSelect")).toEqual([["https://partners.example.com/orders"]]);
    await expect(page.getByRole("textbox", { name: "URL of the address" })).toHaveAttribute("readonly", "");
    await page.getByRole("radio", { name: "Custom URL" }).click();
    expect((await storyArgCalls(page, "onSourceChange")).at(-1)).toEqual([null]);
  });

  test("describes the list with what is wrong", async ({ page }) => {
    await openStory(page, "forms-urlcontrol--missing");
    await expect(addresses(page)).toHaveAccessibleDescription(/no longer exists.*The system the platform/u);
  });
});

test.describe("FeatureOffInDemo", () => {
  for (const [name, variant] of [
    ["default", "a page"],
    ["inline", "a button"],
  ] as const) {
    test(`explains itself in place of ${variant} and links to the address of the installation`, async ({
      page,
    }) => {
      await openStory(page, `feedback-featureoffindemo--${name}`);
      await expect(page.getByText("“Import files” is not available in this demo")).toBeVisible();
      const link = page.getByRole("link", { name: "Talk to us" });
      await expect(link).toHaveAttribute("href", "https://example.com/contact");
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    });
  }

  test("says when somebody opens the link, with the mouse, its middle button or the keyboard", async ({
    page,
  }) => {
    await openStory(page, "feedback-featureoffindemo--default");
    // The page of the link is not opened in the test.
    await page.evaluate(() => {
      for (const type of ["click", "auxclick"])
        document.addEventListener(type, (event) => event.preventDefault());
    });
    const link = page.getByRole("link", { name: "Talk to us" });
    await link.click();
    expect(await storyArgCalls(page, "onContact")).toHaveLength(1);
    await link.click({ button: "middle" });
    expect(await storyArgCalls(page, "onContact")).toHaveLength(2);
    await link.press("Enter");
    expect(await storyArgCalls(page, "onContact")).toHaveLength(3);
    await link.click({ button: "right" });
    expect(await storyArgCalls(page, "onContact")).toHaveLength(3);
  });

  for (const name of ["without-link", "inline-without-link"]) {
    test(`shows only the explanation without an address (${name})`, async ({ page }) => {
      await openStory(page, `feedback-featureoffindemo--${name}`);
      await expect(page.getByText(/^This demo contains only invented data/u)).toBeVisible();
      await expect(page.getByRole("link")).toHaveCount(0);
    });
  }

  test("speaks German", async ({ page }) => {
    await openStory(page, "feedback-featureoffindemo--in-german");
    await expect(page.getByText("„Dateien importieren“ ist in dieser Demo nicht verfügbar")).toBeVisible();
    await expect(page.getByRole("link", { name: "Sprechen Sie mit uns" })).toBeVisible();
  });
});

test.describe("Logo", () => {
  test("shows a wide logo whole, in its own proportions", async ({ page }) => {
    await openStory(page, "components-logo--very-wide");
    const box = await page.getByRole("img", { name: "Kestrel Logistics" }).boundingBox();
    expect(box?.width).toBe(176);
    await expect(page.getByRole("img", { name: "Kestrel Logistics" })).toHaveCSS("object-fit", "contain");
  });

  test("has a light grey box, unless it brings its own background", async ({ page }) => {
    const image = page.getByRole("img", { name: "Kestrel Logistics" });
    await openStory(page, "components-logo--square");
    await expect(image).toHaveCSS("background-color", "rgb(217, 216, 210)");
    await openStory(page, "components-logo--with-own-background");
    await expect(image).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  });

  test("falls back to the initials when it cannot be loaded", async ({ page }) => {
    await openStory(page, "components-logo--broken");
    await expect(page.locator("[data-initials=KL]")).toBeVisible();
    await expect(page.getByRole("img")).toHaveCount(0);
  });
});

test.describe("FileDropzone", () => {
  /** Drops a file on the element and says whether the browser would still open it. */
  const drop = (target: Locator): Promise<boolean> =>
    target.evaluate((element) => {
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(new File(["a"], "logo.png", { type: "image/png" }));
      const event = new DragEvent("drop", { dataTransfer, bubbles: true, cancelable: true });
      element.dispatchEvent(event);
      return !event.defaultPrevented;
    });

  test("takes a dropped file and a chosen one", async ({ page }) => {
    await openStory(page, "forms-filedropzone--takes-a-file");
    expect(await drop(page.getByRole("button", { name: /Upload File/u }))).toBe(false);
    await expect(page.getByText("logo.png")).toBeVisible();
    await page
      .getByLabel("File", { exact: true })
      .setInputFiles({ name: "other.png", mimeType: "image/png", buffer: Buffer.from("b") });
    await expect(page.getByText("other.png")).toBeVisible();
  });

  test("keeps the page when a file is dropped beside it", async ({ page }) => {
    await openStory(page, "forms-filedropzone--takes-a-file");
    expect(await drop(page.locator("body"))).toBe(false);
    await expect(page.getByText("No file yet")).toBeVisible();
  });
});

test.describe("SaveBar", () => {
  test("is there while something is unsaved", async ({ page }) => {
    await openStory(page, "layouts-savebar--on-a-page");
    const save = page.getByRole("button", { name: "Save Changes" });
    await expect(save).toHaveCount(0);
    await page.getByRole("textbox", { name: "Name" }).fill("Acme");
    await save.click();
    await expect(save).toHaveCount(0);
    await expect(page.getByRole("textbox", { name: "Name" })).toHaveValue("Acme");
  });
});

test.describe("InfoPopover", () => {
  test("opens by keyboard and closes with Escape", async ({ page }) => {
    await openStory(page, "overlays-infopopover--default");
    await page.getByRole("button", { name: "More information" }).press("Enter");
    const panel = page.getByRole("dialog", { name: "Managed by the operator" });
    await expect(panel).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
  });
});
