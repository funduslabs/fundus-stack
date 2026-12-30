import type { Page, Request } from "playwright/test";
import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";
import { expectSettledAccessible } from "./support/expectSettledAccessible.ts";
import { chooseRowAction } from "./support/chooseRowAction.ts";
import { toasts } from "./support/toasts.ts";

const API = "/api/platform/v1";
/** The SIEM subscription of the stories' platform, with its delivery log. */
const SIEM = "01900000-000f-7736-8965-6d0000000000";

/** Every request to the platform API the page sends from now on. */
function platformRequests(page: Page): Request[] {
  const requests: Request[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith(API)) requests.push(request);
  });
  return requests;
}

/** The path of a request below the platform API. */
function pathOf(request: Request): string {
  return new URL(request.url()).pathname.slice(API.length);
}

test("a member without platform.manage_webhooks neither sees nor opens the webhook screens", async ({
  page,
}) => {
  await openStory(page, "routes-webhooks--webhooks-as-member");
  await expect(page.getByRole("heading", { level: 1, name: "Page Not Found" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Webhooks" })).toHaveCount(0);
  await expect(page.locator('a[href="/organization/webhooks"]')).toHaveCount(0);
});

test("the list shows each subscription with its endpoint, event types and status", async ({ page }) => {
  await openStory(page, "routes-webhooks--webhooks");
  const link = page.getByRole("link", { name: "https://siem.kestrel.example/fundus" });
  await expect(link).toHaveAttribute("href", `/organization/webhooks/${SIEM}`);
  const row = page.getByRole("row").filter({ has: link });
  await expect(row.getByText("notes.*")).toBeVisible();
  await expect(row.getByText("Active")).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Webhooks" }),
  ).toBeVisible();
  await expectSettledAccessible(page);
});

test("an admin adds a subscription, sees its secret once and then opens it", async ({ page }) => {
  const requests = platformRequests(page);
  await openStory(page, "routes-webhooks--webhooks-empty");
  await expect(page.getByText("No webhooks yet")).toBeVisible();

  await page.getByRole("button", { name: "Add Webhook" }).click();
  const dialog = page.getByRole("dialog", { name: "Add Webhook" });
  await dialog.getByRole("button", { name: "Create Webhook" }).click();
  await expect(dialog.getByText("Enter a URL that starts with https://.")).toBeVisible();
  await expect(dialog.getByText("Enter at least one event type.")).toBeVisible();
  const url = dialog.getByRole("textbox", { name: "Endpoint URL" });
  await expect(url).toBeFocused();
  await expect(url).toHaveAttribute("aria-invalid", "true");
  await expectSettledAccessible(page);

  await url.fill(" https://siem.example.com/in ");
  const eventTypes = dialog.getByRole("combobox", { name: "Event types" });
  await eventTypes.fill("gateway.*,");
  await eventTypes.fill("platform.user.deactivated,");
  await dialog.getByRole("button", { name: "Create Webhook" }).click();

  const shown = page.getByRole("dialog", { name: "Signing Secret" });
  const secret = shown.getByRole("textbox", { name: "Secret" });
  await expect(secret).toHaveValue("whsec_story_shown_once");
  await expect(secret).toHaveAttribute("readonly", "");
  await expect(shown.getByText("Copy the secret now. It is not shown again.")).toBeVisible();
  const created = requests.find(
    (request) => request.method() === "POST" && pathOf(request) === "/webhook-subscriptions",
  );
  expect(created?.postDataJSON()).toEqual({
    data: {
      type: "webhook-subscriptions",
      attributes: {
        url: "https://siem.example.com/in",
        eventTypes: ["gateway.*", "platform.user.deactivated"],
      },
    },
  });
  // No Idempotency-Key: the platform would keep a copy of the secret for replays.
  expect(created?.headers()["idempotency-key"]).toBeUndefined();
  await expectSettledAccessible(page);

  await shown.getByRole("button", { name: "Done" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "https://siem.example.com/in" })).toBeVisible();
  await expect(page.getByText("No deliveries yet")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Secret" })).toHaveCount(0);
  await expect(page.getByText("whsec_story_shown_once")).toHaveCount(0);
});

test("an event type the platform refuses is named at the event types", async ({ page }) => {
  await openStory(page, "routes-webhooks--create-webhook-event-type-refused");
  const dialog = page.getByRole("dialog", { name: "Add Webhook" });
  await dialog.getByRole("textbox", { name: "Endpoint URL" }).fill("https://siem.example.com/in");
  const eventTypes = dialog.getByRole("combobox", { name: "Event types" });
  await eventTypes.fill("platform.user.*,");
  await eventTypes.fill("gateway.*,");
  await dialog.getByRole("button", { name: "Create Webhook" }).click();

  const error = dialog.getByText(/^gateway\.\* cannot be subscribed/u);
  await expect(error).toBeVisible();
  const errorId = await error.getAttribute("id");
  expect(errorId).toBeTruthy();
  expect((await eventTypes.getAttribute("aria-describedby"))?.split(" ")).toContain(errorId);
});

test("suggests event types while typing, and refuses at once what is none", async ({ page }) => {
  await openStory(page, "routes-webhooks--create-webhook");
  const dialog = page.getByRole("dialog", { name: "Add Webhook" });
  const eventTypes = dialog.getByRole("combobox", { name: "Event types" });
  await eventTypes.fill("platform.user.cre");
  await page.getByRole("option", { name: /^platform\.user\.created/u }).click();
  await expect(dialog.getByRole("button", { name: "Remove platform.user.created" })).toBeVisible();

  await eventTypes.fill("Not-a-type,");
  await dialog.getByRole("textbox", { name: "Description" }).focus();
  await expect(dialog.getByText(/“Not-a-type” is not an event type/u)).toBeVisible();
  await expectSettledAccessible(page);
  await dialog.getByRole("button", { name: "Remove Not-a-type" }).click();
  await expect(dialog.getByText(/is not an event type/u)).toHaveCount(0);
});

test("editing sends only what changed, with the ETag, and gives the focus back", async ({ page }) => {
  const requests = platformRequests(page);
  await openStory(page, "routes-webhook--webhook");
  const opener = page.getByRole("button", { name: "Edit", exact: true });
  await opener.click();
  const dialog = page.getByRole("dialog", { name: "Edit Webhook" });
  await expect(dialog.getByRole("textbox", { name: "Endpoint URL" })).toHaveValue(
    "https://siem.kestrel.example/fundus",
  );
  await expect(dialog.getByRole("button", { name: "Remove notes.*" })).toBeVisible();
  await dialog.getByRole("textbox", { name: "Description" }).fill("SIEM in Frankfurt");
  await dialog.getByRole("button", { name: "Save Changes" }).click();

  await expect(toasts(page).getByText("The webhook was saved.")).toBeVisible();
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
  const [patch, ...more] = requests.filter((request) => request.method() === "PATCH");
  expect(more).toEqual([]);
  expect(patch?.headers()["if-match"]).toBe('"1"');
  expect(patch?.postDataJSON()).toEqual({
    data: { type: "webhook-subscriptions", id: SIEM, attributes: { description: "SIEM in Frankfurt" } },
  });
});

test("saving without a change sends nothing", async ({ page }) => {
  const requests = platformRequests(page);
  await openStory(page, "routes-webhook--edit-webhook");
  const dialog = page.getByRole("dialog", { name: "Edit Webhook" });
  await dialog.getByRole("button", { name: "Save Changes" }).click();
  await expect(dialog).toBeHidden();
  expect(requests.filter((request) => request.method() !== "GET")).toEqual([]);
});

test("a webhook that changed meanwhile is not overwritten, and the form keeps the entries", async ({
  page,
}) => {
  await openStory(page, "routes-webhook--edit-webhook-changed-meanwhile");
  const dialog = page.getByRole("dialog", { name: "Edit Webhook" });
  await expect(dialog.getByRole("alert")).toContainText("Someone changed this webhook in the meantime.");
  await expect(dialog.getByRole("textbox", { name: "Description" })).toHaveValue("SIEM in Frankfurt");
});

test("the menu of a row edits the webhook, and the list shows the change", async ({ page }) => {
  await openStory(page, "routes-webhooks--webhooks");
  await chooseRowAction(page, "https://siem.kestrel.example/fundus", "Edit");
  const dialog = page.getByRole("dialog", { name: "Edit Webhook" });
  await dialog.getByRole("textbox", { name: "Description" }).fill("Security operations");
  await dialog.getByRole("button", { name: "Save Changes" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("cell", { name: "Security operations", exact: true })).toBeVisible();
});

test("a subscription shows its delivery log and delivers an event again", async ({ page }) => {
  const requests = platformRequests(page);
  await openStory(page, "routes-webhook--webhook");
  await expect(
    page.getByRole("heading", { level: 1, name: "https://siem.kestrel.example/fundus" }),
  ).toBeVisible();
  const log = page.getByRole("table", { name: "Deliveries of this webhook" });
  const delivered = log
    .getByRole("row")
    .filter({ hasText: "notes.notebook.created" })
    .filter({ hasText: "204" });
  await expect(delivered.getByText("Succeeded").first()).toBeVisible();
  const read = requests.find((request) => pathOf(request) === "/webhook-deliveries");
  expect(new URL(read?.url() ?? "http://invalid").searchParams.get("filter[subscription]")).toBe(SIEM);
  await expectSettledAccessible(page);
  await expect(log.getByText("Redelivery")).toHaveCount(0);

  await log
    .getByRole("button", { name: /^Actions for notes\.notebook\.created/u })
    .first()
    .click();
  await page.getByRole("menuitem", { name: "Redeliver", exact: true }).click();

  await expect(toasts(page).getByText("The event is delivered again.")).toBeVisible();
  const redelivery = log.getByRole("row").filter({ hasText: "Redelivery" });
  await expect(redelivery).toHaveCount(1);
  await expect(redelivery.getByText("Pending")).toBeVisible();
  await expect(redelivery.getByText("notes.notebook.created")).toBeVisible();
  expect(
    requests.filter(
      (request) =>
        request.method() === "POST" &&
        /^\/webhook-deliveries\/[0-9a-f-]{36}\/redeliver$/u.test(pathOf(request)),
    ),
  ).toHaveLength(1);
});

test("a redelivery refused because the subscription was disabled meanwhile reads the subscription again, in the page's language", async ({
  page,
}) => {
  const requests = platformRequests(page);
  const reads = () =>
    requests.filter(
      (request) => request.method() === "GET" && pathOf(request) === `/webhook-subscriptions/${SIEM}`,
    ).length;
  await openStory(page, "routes-webhook--webhook-redelivery-refused");
  const log = page.getByRole("table", { name: "Zustellungen dieses Webhooks" });
  await expect(log.getByText("Zugestellt").first()).toBeVisible();
  const before = reads();

  await log
    .getByRole("button", { name: /^Aktionen für notes\.notebook\.created/u })
    .first()
    .click();
  await page.getByRole("menuitem", { name: "Erneut zustellen", exact: true }).click();

  await expect.poll(reads).toBeGreaterThan(before);
});

test("a subscription that disabled itself says so and is enabled with its ETag", async ({ page }) => {
  const requests = platformRequests(page);
  await openStory(page, "routes-webhook--webhook-disabled-after-failures");
  await expect(page.getByText("Deliveries stopped after repeated failures", { exact: false })).toBeVisible();
  await expect(page.getByText("Disabled after failures").first()).toBeVisible();
  const log = page.getByRole("table", { name: "Deliveries of this webhook" });
  await log.getByRole("button", { name: /^Actions for/u }).click();
  await expect(page.getByRole("menuitem", { name: "Redeliver" })).toBeDisabled();
  await page.keyboard.press("Escape");

  await page.getByRole("button", { name: "Enable" }).click();

  await expect(page.getByRole("button", { name: "Disable" })).toBeVisible();
  const patch = requests.find((request) => request.method() === "PATCH");
  expect(patch?.headers()["if-match"]).toBe('"1"');
  expect(patch?.postDataJSON()).toEqual({
    data: {
      type: "webhook-subscriptions",
      id: "01900000-000f-7636-8861-740000000000",
      attributes: { status: "active" },
    },
  });
});

test("rotating the secret asks first, shows the new secret once and returns focus", async ({ page }) => {
  const requests = platformRequests(page);
  await openStory(page, "routes-webhook--webhook");
  const opener = page.getByRole("button", { name: "Rotate Secret" });
  await opener.click();
  const dialog = page.getByRole("alertdialog", { name: "Rotate the signing secret?" });

  await dialog.getByRole("button", { name: "Rotate Secret" }).click();

  const secret = page.getByRole("textbox", { name: "Secret" });
  await expect(secret).toHaveValue("whsec_story_rotated");
  const rotation = requests.find((request) => pathOf(request).endsWith("/rotate-secret"));
  expect(rotation?.method()).toBe("POST");
  expect(rotation?.headers()["idempotency-key"]).toBeUndefined();
  await page.getByRole("button", { name: "Done" }).click();
  await expect(secret).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test("a rotated secret stays on screen when reading the subscription again fails", async ({ page }) => {
  await openStory(page, "routes-webhook--webhook-read-fails-after-rotation");
  await page.getByRole("button", { name: "Rotate Secret" }).click();
  const dialog = page.getByRole("alertdialog", { name: "Rotate the signing secret?" });

  await dialog.getByRole("button", { name: "Rotate Secret" }).click();

  const secret = page.getByRole("textbox", { name: "Secret" });
  await expect(secret).toHaveValue("whsec_story_rotated");
  // The read is tried three more times (1 s, 2 s, 4 s apart) before the page gives up.
  await expect(page.getByText("The webhooks could not be loaded.")).toBeVisible({ timeout: 15_000 });
  await expect(secret).toHaveValue("whsec_story_rotated");
});

test("cancelling the deletion returns focus to Delete", async ({ page }) => {
  await openStory(page, "routes-webhook--webhook");
  const opener = page.getByRole("button", { name: "Delete" });
  await opener.click();
  const dialog = page.getByRole("alertdialog", { name: "Delete this webhook?" });

  await dialog.getByRole("button", { name: "Cancel" }).click();

  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test("deleting a subscription asks first, sends its ETag and returns to the list", async ({ page }) => {
  const requests = platformRequests(page);
  await openStory(page, "routes-webhook--webhook");
  await page.getByRole("button", { name: "Delete" }).click();
  const dialog = page.getByRole("alertdialog", { name: "Delete this webhook?" });

  await dialog.getByRole("button", { name: "Delete Webhook" }).click();

  await expect(page.getByRole("heading", { level: 1, name: "Webhooks" })).toBeVisible();
  await expect(page.getByRole("link", { name: "https://chat.kestrel.example/hooks/fundus" })).toBeVisible();
  await expect(page.getByRole("link", { name: "https://siem.kestrel.example/fundus" })).toHaveCount(0);
  const deletion = requests.find((request) => request.method() === "DELETE");
  expect(deletion === undefined ? undefined : pathOf(deletion)).toBe(`/webhook-subscriptions/${SIEM}`);
  expect(deletion?.headers()["if-match"]).toBe('"1"');
});

test("a subscription that does not exist says so", async ({ page }) => {
  await openStory(page, "routes-webhook--webhook-not-found");
  // The console's queries try a failed read three more times (1 s, 2 s, 4 s apart) before they give up.
  await expect(page.getByText("This webhook does not exist or was deleted.")).toBeVisible({
    timeout: 15_000,
  });
});

test("the webhook page speaks German", async ({ page }) => {
  await openStory(page, "routes-webhook--webhook-in-german");
  await expect(page.getByRole("heading", { name: "Zustellprotokoll" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Geheimnis erneuern" })).toBeVisible();
  await expect(page.getByText("Zugestellt").first()).toBeVisible();
});
