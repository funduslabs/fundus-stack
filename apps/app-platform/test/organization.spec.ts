import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";
import type { Page, Request } from "playwright/test";
import { expectSettledAccessible } from "./support/expectSettledAccessible.ts";
import { toasts } from "./support/toasts.ts";
import { chooseRowAction } from "./support/chooseRowAction.ts";

/**
 * The organisation's own screens: the users with their invitations, one
 * user with their authenticator apps and sessions, and the organisation's
 * settings. Admins (the owner `ADMIN`) invite, deactivate, delete and
 * reset; members (`MEMBER`) see the directory read-only.
 */

const API = "/api/platform/v1/organization";
const BOB = "01900000-0000-7626-8f62-000000000000";
const DAVE_INVITATION = "01900000-0010-7646-8176-650000000000";

/** What a request sent: method, path with query, and its JSON body. */
interface Sent {
  readonly method: string;
  readonly path: string;
  readonly headers: Record<string, string>;
  readonly body: unknown;
}

/** Records every request to the platform API the page sends from now on. */
function recordRequests(page: Page): Sent[] {
  const sent: Sent[] = [];
  page.on("request", (request: Request) => {
    const url = new URL(request.url());
    if (!url.pathname.startsWith("/api/platform/v1/")) return;
    const text = request.postData();
    sent.push({
      method: request.method(),
      path: `${url.pathname}${url.search}`,
      headers: request.headers(),
      body: text === null || text === "" ? undefined : JSON.parse(text),
    });
  });
  return sent;
}

/** The first recorded request with `method` to `path` (without query). */
function find(sent: readonly Sent[], method: string, path: string): Sent | undefined {
  return sent.find((request) => request.method === method && request.path.split("?")[0] === path);
}

test.describe("users", () => {
  test("lists users and, for an admin, the invite button and pending invitations", async ({ page }) => {
    const sent = recordRequests(page);
    await openStory(page, "routes-users--users");
    await expect(page.getByRole("link", { name: "Bob", exact: true })).toHaveAttribute(
      "href",
      new RegExp(`/organization/users/${BOB}$`, "u"),
    );
    await expect(page.getByRole("heading", { level: 1, name: "Users" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Invite User" })).toBeVisible();
    await expect(page.getByText("dave@kestrel.example")).toBeVisible();
    // Beside the count of the navigation, which reads one user.
    expect(sent.some((request) => /\/users\?.*sort=displayName/u.test(request.path))).toBe(true);
    await expectSettledAccessible(page);
  });

  test("shows a member the directory read-only, without invitations", async ({ page }) => {
    const sent = recordRequests(page);
    await openStory(page, "routes-users--users-as-member");
    await expect(page.getByRole("link", { name: "Ada", exact: true })).toHaveAttribute(
      "href",
      /\/organization\/users\/01900000-0000-7616-8461-000000000000$/u,
    );
    await expect(page.getByRole("link", { name: "Bob", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Invite User" })).toHaveCount(0);
    await expect(page.getByText("Pending invitations")).toHaveCount(0);
    expect(sent.some((request) => request.path.startsWith(`${API}/invitations`))).toBe(false);
  });

  test("marks emergency accounts in the list", async ({ page }) => {
    await openStory(page, "routes-users--users-with-emergency-account");
    const bob = page.getByRole("row").filter({ has: page.getByRole("link", { name: "Bob", exact: true }) });
    await expect(bob.getByText("Emergency account", { exact: true })).toBeVisible();
    await expect(page.getByText("Emergency account", { exact: true })).toHaveCount(1);
  });

  test("says so when the platform does not show the directory", async ({ page }) => {
    await openStory(page, "routes-users--users-hidden");
    await expect(page.getByText("No access to users")).toBeVisible();
  });

  test("filters by search and status on the server", async ({ page }) => {
    const sent = recordRequests(page);
    await openStory(page, "routes-users--users-as-member");
    await expect(page.getByRole("link", { name: "Bob", exact: true })).toBeVisible();
    await page.getByRole("searchbox", { name: "Search by name or email" }).fill("bo");
    await page.getByRole("button", { name: "Filter" }).click();
    await page.getByRole("menuitemcheckbox", { name: "Deactivated" }).click();
    await page.keyboard.press("Escape");
    await expect
      .poll(() =>
        sent.some(
          (request) =>
            decodeURIComponent(request.path).includes("filter[search]=bo") &&
            decodeURIComponent(request.path).includes("filter[status]=deactivated"),
        ),
      )
      .toBe(true);
  });

  test("invites by email with an idempotency key and shows a refusal at the field", async ({ page }) => {
    const sent = recordRequests(page);
    await openStory(page, "routes-users--invite-user-refused-once");
    await page.getByRole("button", { name: "Invite User" }).click();
    const dialog = page.getByRole("dialog", { name: "Invite a User" });
    await dialog.getByRole("textbox", { name: /Email/u }).fill("carol@kestrel.example");
    await dialog.getByRole("button", { name: "Send Invitation" }).click();
    await expect(dialog.getByText("This address already has a pending invitation.")).toBeVisible();
    await dialog.getByRole("button", { name: "Send Invitation" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText("Invitation sent to carol@kestrel.example", { exact: true })).toBeVisible();
    const posts = sent.filter(
      (request) => request.method === "POST" && request.path === `${API}/invitations`,
    );
    expect(posts).toHaveLength(2);
    // Without teams and roles it names none: naming them needs permissions of their own.
    const invitation = {
      data: { type: "invitations", attributes: { email: "carol@kestrel.example" }, relationships: {} },
    };
    expect(posts.map((post) => post.body)).toEqual([invitation, invitation]);
    // A new attempt is a new request, not a replay of the refused one.
    expect(posts[0]?.headers["idempotency-key"]).toBeTruthy();
    expect(posts[1]?.headers["idempotency-key"]).toBeTruthy();
    expect(posts[0]?.headers["idempotency-key"]).not.toEqual(posts[1]?.headers["idempotency-key"]);
    // The new invitation is listed with the pending ones.
    await expect(page.getByRole("cell", { name: "carol@kestrel.example", exact: true })).toBeVisible();
  });

  test("invites into a team with a role, and the pending invitation names both", async ({ page }) => {
    const sent = recordRequests(page);
    await openStory(page, "routes-users--invite-user");
    const dialog = page.getByRole("dialog", { name: "Invite a User" });
    await dialog.getByRole("textbox", { name: /Email/u }).fill("carol@kestrel.example");
    await dialog.getByRole("combobox", { name: "Teams" }).fill("Engineering");
    await page
      .getByRole("option", { name: /^Engineering/u })
      .first()
      .click();
    await dialog.getByRole("combobox", { name: "Roles" }).fill("Auditor");
    await page.getByRole("option", { name: /^Auditor/u }).click();
    await expectSettledAccessible(page);
    await dialog.getByRole("button", { name: "Send Invitation" }).click();
    await expect(dialog).toBeHidden();
    expect(find(sent, "POST", `${API}/invitations`)?.body).toMatchObject({
      data: {
        relationships: {
          teams: { data: [{ type: "teams", id: expect.any(String) }] },
          roles: { data: [{ type: "roles", id: expect.any(String) }] },
        },
      },
    });
    const row = page.getByRole("row").filter({ hasText: "carol@kestrel.example" });
    await expect(row.getByText("Engineering", { exact: true })).toBeVisible();
    await expect(row.getByText("Auditor", { exact: true })).toBeVisible();
  });

  test("a refusal of the roles shows in the dialog, which keeps the address", async ({ page }) => {
    await openStory(page, "routes-users--invite-user-roles-refused-once");
    const dialog = page.getByRole("dialog", { name: "Invite a User" });
    const email = dialog.getByRole("textbox", { name: /Email/u });
    await email.fill("carol@kestrel.example");
    await dialog.getByRole("combobox", { name: "Roles" }).fill("Auditor");
    await page.getByRole("option", { name: /^Auditor/u }).click();
    await dialog.getByRole("button", { name: "Send Invitation" }).click();
    await expect(dialog.getByRole("alert")).toContainText("You can only give access that you hold yourself.");
    await expect(email).toHaveValue("carol@kestrel.example");
    await expect(dialog.getByRole("button", { name: "Remove Auditor" })).toBeVisible();
  });

  test("marks the signed-in user, and says which users a directory maintains", async ({ page }) => {
    await openStory(page, "routes-users--users");
    const ada = page.getByRole("row").filter({ has: page.getByRole("link", { name: "Ada", exact: true }) });
    await expect(ada.getByText("(You)")).toBeVisible();
    await expect(page.getByText("(You)")).toHaveCount(1);
    // Read after the name of each, and the tooltip of its icon.
    await expect(page.getByText(/^This user comes from your company.s directory/u).first()).toBeAttached();
  });

  test("revokes an invitation with the ETag of the invitation", async ({ page }) => {
    const sent = recordRequests(page);
    await openStory(page, "routes-users--users");
    await chooseRowAction(page, "dave@kestrel.example", "Revoke");
    const confirm = page.getByRole("alertdialog", { name: "Revoke this invitation?" });
    await confirm.getByRole("button", { name: "Revoke" }).click();
    await expect(page.getByText("Invitation to dave@kestrel.example revoked", { exact: true })).toBeVisible();
    // The invitation is no longer pending.
    await expect(page.getByRole("cell", { name: "dave@kestrel.example", exact: true })).toHaveCount(0);
    // The ETag the platform answered for the invitation: version 1 of the fixtures.
    expect(find(sent, "GET", `${API}/invitations/${DAVE_INVITATION}`)).toBeDefined();
    const patch = find(sent, "PATCH", `${API}/invitations/${DAVE_INVITATION}`);
    expect(patch?.headers["if-match"]).toBe('"1"');
    expect(patch?.body).toEqual({
      data: { type: "invitations", id: DAVE_INVITATION, attributes: { status: "revoked" } },
    });
  });

  test("an admin invites someone and revokes the invitation", async ({ page }) => {
    await openStory(page, "routes-users--users");
    await page.getByRole("button", { name: "Invite User" }).click();
    const dialog = page.getByRole("dialog", { name: "Invite a User" });
    await dialog.getByRole("textbox", { name: /Email/u }).fill("carol@mail.test");
    await dialog.getByRole("button", { name: "Send Invitation" }).click();
    await expect(page.getByText("Invitation sent to carol@mail.test", { exact: true })).toBeVisible();
    await chooseRowAction(page, "carol@mail.test", "Revoke");
    await page
      .getByRole("alertdialog", { name: "Revoke this invitation?" })
      .getByRole("button", { name: "Revoke" })
      .click();
    await expect(page.getByText("Invitation to carol@mail.test revoked", { exact: true })).toBeVisible();
    await expect(page.getByRole("cell", { name: "carol@mail.test", exact: true })).toHaveCount(0);
  });
});

test.describe("a user", () => {
  test("shows the profile and credentials, and deactivates with If-Match, then reactivates", async ({
    page,
  }) => {
    const sent = recordRequests(page);
    await openStory(page, "routes-user--user");
    await expect(page.getByRole("heading", { level: 1, name: "Bob" })).toBeVisible();
    await expect(page.getByText("Chrome on Windows")).toBeVisible();
    await expect(page.getByText("No authenticator app set up.")).toBeVisible();
    await expectSettledAccessible(page);

    await page.getByRole("button", { name: "Deactivate" }).click();
    const confirm = page.getByRole("alertdialog", { name: "Deactivate “Bob”?" });
    await confirm.getByRole("button", { name: "Deactivate" }).click();
    await expect(page.getByText("“Bob” deactivated", { exact: true })).toBeVisible();
    await expect(page.getByText("Deactivated", { exact: true }).first()).toBeVisible();
    const patch = find(sent, "PATCH", `${API}/users/${BOB}`);
    expect(patch?.headers["if-match"]).toBe('"1"');
    expect(patch?.body).toEqual({ data: { type: "users", id: BOB, attributes: { status: "deactivated" } } });

    await page.getByRole("button", { name: "Reactivate" }).click();
    await expect(page.getByText("“Bob” reactivated", { exact: true })).toBeVisible();
    await expect(page.getByText("Active", { exact: true }).first()).toBeVisible();
    const patches = sent.filter((request) => request.method === "PATCH");
    // The reactivation sends the ETag of the deactivated user.
    expect(patches[1]?.headers["if-match"]).toBe('"2"');
    expect(patches[1]?.body).toEqual({ data: { type: "users", id: BOB, attributes: { status: "active" } } });
  });

  test("keeps the last emergency account while single sign-on is enforced", async ({ page }) => {
    await openStory(page, "routes-user--emergency-account-user");
    const emergency = page.getByRole("switch", { name: /Emergency account/u });
    await expect(emergency).toBeChecked();
    await emergency.click();
    await expect(
      toasts(page).getByText(
        "Single sign-on is enforced, so the organization needs at least one active emergency account.",
      ),
    ).toBeVisible();
    await expect(emergency).toBeChecked();
  });

  test("leaves out the authenticator apps the platform refuses on one's own page", async ({ page }) => {
    await openStory(page, "routes-user--own-user-without-authenticator-apps");
    await expect(page.getByText("Chrome on Windows")).toBeVisible();
    await expect(page.getByText("Authenticator apps")).toHaveCount(0);
  });

  test("signs a user out everywhere", async ({ page }) => {
    const sent = recordRequests(page);
    await openStory(page, "routes-user--user");
    await expect(page.getByText("Chrome on Windows")).toBeVisible();
    await page.getByRole("button", { name: "Sign Out Everywhere" }).click();
    await page
      .getByRole("alertdialog", { name: "Sign out “Bob” everywhere?" })
      .getByRole("button", { name: "Sign Out Everywhere" })
      .click();
    await expect(page.getByText("“Bob” signed out everywhere", { exact: true })).toBeVisible();
    await expect(page.getByText("Not signed in anywhere.")).toBeVisible();
    expect(find(sent, "DELETE", `${API}/users/${BOB}/sessions`)).toBeDefined();
  });

  test("resets the authenticator app of a user who lost it", async ({ page }) => {
    const sent = recordRequests(page);
    await openStory(page, "routes-user--user-with-authenticator-app");
    await chooseRowAction(page, "Pixel 8", "Reset");
    await page
      .getByRole("alertdialog", { name: "Reset the authenticator app of “Amara Okafor”?" })
      .getByRole("button", { name: "Reset" })
      .click();
    await expect(page.getByText("Authenticator app of “Amara Okafor” reset", { exact: true })).toBeVisible();
    await expect(page.getByText("No authenticator app set up.")).toBeVisible();
    expect(
      sent.some(
        (request) => request.method === "POST" && /\/mfa-factors\/[\w-]+\/reset$/u.test(request.path),
      ),
    ).toBe(true);
  });

  test("deletes a user and goes back to the list", async ({ page }) => {
    const sent = recordRequests(page);
    await openStory(page, "routes-user--user");
    await page.getByRole("button", { name: "Delete User" }).click();
    const confirm = page.getByRole("alertdialog", { name: "Delete “Bob”?" });
    await confirm.getByRole("button", { name: "Delete User" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Users" })).toBeVisible();
    await expect(page.getByText("“Bob” deleted", { exact: true })).toBeVisible();
    expect(find(sent, "DELETE", `${API}/users/${BOB}`)?.headers["if-match"]).toBe('"1"');
    await expect(page.getByRole("link", { name: "Bob", exact: true })).toHaveCount(0);
  });

  test("is read-only for a member and leaves out what the platform does not show", async ({ page }) => {
    const sent = recordRequests(page);
    await openStory(page, "routes-user--user-as-member");
    await expect(page.getByRole("heading", { level: 1, name: "Ada" })).toBeVisible();
    await expect(page.getByText("Loading…")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Deactivate" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Delete User" })).toHaveCount(0);
    await expect(page.getByRole("switch", { name: /Emergency account/u })).toBeDisabled();
    await expect(page.getByText("Sessions")).toHaveCount(0);
    await expect(page.getByText("Authenticator apps")).toHaveCount(0);
    // Nor are the credentials asked for, which the platform refuses a member.
    expect(sent.some((request) => /\/users\/[\w-]+\/(mfa-factors|sessions)/u.test(request.path))).toBe(false);
  });

  test("requests nothing for an id that is not a user id", async ({ page }) => {
    const sent = recordRequests(page);
    await openStory(page, "routes-user--user-with-invalid-id");
    await expect(page.getByRole("heading", { level: 1, name: "User Not Found" })).toBeVisible();
    expect(sent.some((request) => request.path.startsWith(`${API}/users/`))).toBe(false);
  });

  test("is not found when the platform does not show it", async ({ page }) => {
    await openStory(page, "routes-user--unknown-user");
    await expect(page.getByRole("heading", { level: 1, name: "User Not Found" })).toBeVisible();
  });
});

test.describe("pages of a collection", () => {
  test("reads the next page of the same collection and ignores a link elsewhere", async ({ page }) => {
    const sent = recordRequests(page);
    await openStory(page, "routes-users--invitations-in-pages");
    await page.getByRole("button", { name: "Show More Invitations" }).click();
    await expect(page.getByText("sven.olsen@kestrel.example")).toBeVisible();
    await expect(page.getByText("dave@kestrel.example")).toBeVisible();
    const second = sent.find((request) => request.path.includes("page%5Bafter%5D=c1"));
    // The filter and sort of the first request, not those of the link.
    expect(second?.path.split("?")[0]).toBe(`${API}/invitations`);
    expect(second?.path).toContain("filter%5Bstatus%5D=pending");
    expect(second?.path).not.toContain("accepted");
    await expect(page.getByRole("button", { name: "Show More Invitations" })).toHaveCount(0);
    expect(sent.some((request) => request.path.includes("c2"))).toBe(false);
  });
});

test.describe("organization settings", () => {
  test("saves name, language and MFA with If-Match", async ({ page }) => {
    const sent = recordRequests(page);
    await openStory(page, "routes-organization-settings--organization-settings");
    await page.getByRole("textbox", { name: /Name/u }).fill("Kestrel Freight");
    await page.getByRole("radio", { name: "German" }).click();
    await page.getByRole("switch", { name: /Require an authenticator app/u }).click();
    await expectSettledAccessible(page);
    await page.getByRole("button", { name: "Save Changes" }).click();
    await expect(page.getByText("Settings saved", { exact: true })).toBeVisible();
    const patch = find(sent, "PATCH", API);
    expect(patch?.headers["if-match"]).toBe('"1"');
    expect(patch?.body).toEqual({
      data: {
        type: "organizations",
        id: "01900000-0001-76b6-8573-7472656c0000",
        attributes: {
          name: "Kestrel Freight",
          defaultLocale: "de",
          settings: {
            security: { isMfaRequired: true, isSsoEnforced: false, isJustInTimeProvisioningEnabled: false },
          },
        },
      },
    });
  });

  test("warns before enforcing single sign-on without an emergency account, and shows the refusal", async ({
    page,
  }) => {
    const sent = recordRequests(page);
    await openStory(page, "routes-organization-settings--organization-settings");
    await page.getByRole("switch", { name: /Enforce single sign-on/u }).click();
    await expect(page.getByText("No emergency account yet")).toBeVisible();
    await expect(page.getByRole("link", { name: "Go to Users" })).toHaveAttribute(
      "href",
      /\/organization\/users$/u,
    );
    await expectSettledAccessible(page);
    await page.getByRole("button", { name: "Save Changes" }).click();
    await expect(
      page.getByText(
        "Single sign-on is enforced, so the organization needs at least one active emergency account.",
      ),
    ).toBeVisible();
    await expect(page.getByText("Settings saved", { exact: true })).toHaveCount(0);
    expect(find(sent, "PATCH", API)?.body).toMatchObject({
      data: { attributes: { settings: { security: { isSsoEnforced: true } } } },
    });
    // The refusal belongs to the choice: switching it off again clears it.
    await page.getByRole("switch", { name: /Enforce single sign-on/u }).click();
    await expect(page.getByText("No emergency account yet")).toHaveCount(0);
    await expect(
      page.getByText(
        "Single sign-on is enforced, so the organization needs at least one active emergency account.",
      ),
    ).toHaveCount(0);
  });

  test("an admin marks an emergency account, then enforces single sign-on and just-in-time accounts", async ({
    page,
  }) => {
    const sent = recordRequests(page);
    await openStory(page, "routes-user--user");
    await page.getByRole("switch", { name: /Emergency account/u }).click();
    await expect(page.getByText("“Bob” is now an emergency account", { exact: true })).toBeVisible();
    expect(find(sent, "PATCH", `${API}/users/${BOB}`)?.body).toEqual({
      data: { type: "users", id: BOB, attributes: { isBreakGlass: true } },
    });
    await expect(page.getByRole("switch", { name: /Emergency account/u })).toBeChecked();

    await page
      .getByRole("navigation", { name: "Main" })
      .getByRole("link", { name: "Organization Settings" })
      .click();
    await page.getByRole("switch", { name: /Enforce single sign-on/u }).click();
    await page.getByRole("switch", { name: /Create accounts at the first sign-in/u }).click();
    await expect(page.getByRole("switch", { name: /Create accounts at the first sign-in/u })).toBeChecked();
    await page.getByRole("button", { name: "Save Changes" }).click();
    await expect(page.getByText("Settings saved", { exact: true })).toBeVisible();
    await expect(page.getByText("No emergency account yet")).toHaveCount(0);
    expect(find(sent, "PATCH", API)?.body).toMatchObject({
      data: {
        attributes: {
          settings: {
            security: { isMfaRequired: false, isSsoEnforced: true, isJustInTimeProvisioningEnabled: true },
          },
        },
      },
    });
  });

  test("is read-only without platform.manage_organization", async ({ page }) => {
    await openStory(page, "routes-organization-settings--organization-settings-as-member");
    await expect(
      page.getByText("Only administrators of the organization can change these settings."),
    ).toBeVisible();
    await expect(page.getByRole("textbox", { name: /Name/u })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Save Changes" })).toHaveCount(0);
    await expect(page.locator('a[href$="/organization/settings"]')).toHaveCount(0);
    await expect(page.getByRole("region", { name: "Notes" })).toHaveCount(0);
  });

  test("shows the settings of products on their own page, each under its title", async ({ page }) => {
    await openStory(page, "routes-product-settings--product-settings");
    const section = page.getByRole("region", { name: "Notes" });
    await expect(section.getByRole("heading", { level: 2, name: "Notes" })).toBeVisible();
    await expect(
      section.getByText("Deleted notebooks are kept for 30 days.", { exact: false }),
    ).toBeVisible();
  });

  test("shows the settings of products in German", async ({ page }) => {
    await openStory(page, "routes-product-settings--product-settings-in-german");
    const section = page.getByRole("region", { name: "Notizen" });
    await expect(
      section.getByText("Gelöschte Notizbücher werden 30 Tage aufbewahrt.", { exact: false }),
    ).toBeVisible();
  });

  test("is read-only without platform.manage_organization, in German", async ({ page }) => {
    await openStory(page, "routes-organization-settings--organization-settings-as-member-in-german");
    await expect(page.getByRole("heading", { level: 1, name: "Organisationseinstellungen" })).toBeVisible();
    await expect(page.getByRole("textbox", { name: /Name/u })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Änderungen speichern" })).toHaveCount(0);
  });
});

test.describe("navigation", () => {
  test("lists the organisation's pages the user holds the permission for, inside the organisation", async ({
    page,
  }) => {
    await openStory(page, "routes-users--users-as-member");
    const main = page.getByRole("navigation", { name: "Main" });
    await expect(main.getByRole("link", { name: "Users" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Organization Settings" })).toHaveCount(0);

    await openStory(page, "routes-users--users");
    await expect(
      page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Organization Settings" }),
    ).toBeVisible();
  });
});

test.describe("a feature of a module that is off in demos", () => {
  const story = (name: string) => `routes-product-settings--${name}`;

  test("gives way to the shared element with the link of the installation", async ({ page }) => {
    await openStory(page, story("product-settings-in-demo"));
    await expect(page.getByText("“Import Files” is not available in this demo")).toBeVisible();
    await expect(page.getByRole("link", { name: "Talk to Us" })).toHaveAttribute(
      "href",
      "https://example.com/contact",
    );
    await expect(page.getByRole("button", { name: "Import Files" })).toHaveCount(0);
  });

  for (const [name, tenant] of [
    ["product-settings", "a tenant that is no demo"],
    ["product-settings-in-demo-of-others", "a demo in which only another product declares it"],
    ["product-settings-with-unknown-demo-mode", "a tenant whose mode the platform does not say"],
  ] as const) {
    test(`stays in ${tenant}`, async ({ page }) => {
      await openStory(page, story(name));
      await expect(page.getByRole("button", { name: "Import Files" })).toBeVisible();
      await expect(page.getByRole("link", { name: "Talk to Us" })).toHaveCount(0);
    });
  }
});

test.describe("the logo", () => {
  /** A file of the user's device; the fixtures answer every upload with the wide logo. */
  const file = (content: string, name = "logo.png") => ({
    name,
    mimeType: name.endsWith(".svg") ? "image/svg+xml" : "image/png",
    buffer: Buffer.from(content),
  });
  const banner = (page: Page) => page.locator("[data-slot=app-shell-top-bar]");

  test("is shown before it is saved, then in the navigation, and can be removed", async ({ page }) => {
    const sent = recordRequests(page);
    await openStory(page, "routes-organization-settings--organization-settings");
    await expect(banner(page).locator("[data-initials=KL]")).toBeVisible();
    await expect(page.getByRole("button", { name: "Remove Logo" })).toHaveCount(0);
    await page.getByLabel("Logo file").setInputFiles(file("a logo"));
    const dialog = page.getByRole("dialog", { name: "Use this logo?" });
    await dialog.getByRole("button", { name: "Save Logo" }).click();
    await expect(dialog).toBeHidden();
    await expect(toasts(page).getByText("Logo saved")).toBeVisible();
    await expect(banner(page).locator("[data-slot=logo] img")).toBeVisible();
    const patch = find(sent, "PATCH", `${API}/logo`);
    expect(patch?.headers["if-match"]).toBe('"1"');
    expect(patch?.body).toMatchObject({
      data: { type: "logos", attributes: { image: btoa("a logo") } },
    });

    await page.getByRole("button", { name: "Remove Logo" }).click();
    const confirm = page.getByRole("alertdialog", { name: "Remove the logo?" });
    await confirm.getByRole("button", { name: "Remove Logo" }).click();
    await expect(toasts(page).getByText("Logo removed")).toBeVisible();
    await expect(banner(page).locator("[data-initials=KL]")).toBeVisible();
    const removal = sent.filter((request) => request.method === "PATCH")[1];
    expect(removal?.headers["if-match"]).toBe('"2"');
    expect(removal?.body).toMatchObject({ data: { attributes: { image: null } } });
  });

  test("says in the dialog why the platform refuses a file, and keeps the old one", async ({ page }) => {
    await openStory(page, "routes-organization-settings--organization-settings-with-light-logo");
    await page.getByRole("button", { name: "Change Logo" }).click();
    await page
      .getByRole("dialog", { name: "Change Logo" })
      .getByLabel("Logo file")
      .setInputFiles(file("refused"));
    const dialog = page.getByRole("dialog", { name: "Use this logo?" });
    await dialog.getByRole("button", { name: "Save Logo" }).click();
    await expect(dialog.getByRole("alert")).toHaveText(/^This file is damaged\./u);
    await dialog.getByRole("button", { name: "Cancel" }).last().click();
    await expect(banner(page).locator("[data-slot=logo] img")).toBeVisible();
  });

  test("names the wait of up to 10 minutes at the limit of the platform", async ({ page }) => {
    await openStory(page, "routes-organization-settings--organization-settings");
    await page.getByLabel("Logo file").setInputFiles(file("limited"));
    const dialog = page.getByRole("dialog", { name: "Use this logo?" });
    await dialog.getByRole("button", { name: "Save Logo" }).click();
    await expect(dialog.getByRole("alert")).toHaveText(/in 10 minutes at the latest\.$/u);
  });

  test("says in the dialog what is wrong with a file, and forgets it when the dialog closes", async ({
    page,
  }) => {
    await openStory(page, "routes-organization-settings--organization-settings-with-wide-logo");
    await page.getByRole("button", { name: "Change Logo" }).click();
    const dialog = page.getByRole("dialog", { name: "Change Logo" });
    await dialog.getByLabel("Logo file").setInputFiles(file("x".repeat(1_048_577)));
    await expect(dialog.getByRole("alert")).toHaveText(/^This file is larger than 1 MB\./u);
    await expectSettledAccessible(page);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("alert")).toHaveCount(0);
    await page.getByRole("button", { name: "Change Logo" }).click();
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("alert")).toHaveCount(0);
  });

  test("takes no file of another type, as one dragged in could be", async ({ page }) => {
    await openStory(page, "routes-organization-settings--organization-settings");
    await page.getByLabel("Logo file").setInputFiles(file("%PDF", "logo.pdf"));
    await expect(page.getByRole("alert")).toHaveText(/^This file type does not work as a logo\./u);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("leaves the menu beside it its whole name on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openStory(page, "routes-organization-settings--organization-settings-with-wide-logo");
    const label = banner(page).getByText("Organization", { exact: true });
    await expect(banner(page).locator("[data-slot=logo] img")).toBeVisible();
    expect(await label.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
  });

  test("becomes a PNG in the browser when it is an SVG, and nothing of the SVG is uploaded", async ({
    page,
  }) => {
    const sent = recordRequests(page);
    const outside: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes("outside.example")) outside.push(request.url());
    });
    await openStory(page, "routes-organization-settings--organization-settings");
    await expect(page.getByText(/An SVG is converted to a PNG\./u)).toBeVisible();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100" width="200" height="100" onload="window.logoRan = true">
      <script>window.logoRan = true</script>
      <image href="https://outside.example/logo.png" width="10" height="10"/>
      <rect width="200" height="100" fill="#1f4b99"/><text x="20" y="60" fill="#fff">Kestrel</text>
    </svg>`;
    await page.getByLabel("Logo file").setInputFiles(file(svg, "logo.svg"));
    const dialog = page.getByRole("dialog", { name: "Use this logo?" });
    await expect(dialog.getByText("Your SVG was converted to a PNG.")).toBeVisible();
    await dialog.getByRole("button", { name: "Save Logo" }).click();
    await expect(dialog).toBeHidden();
    const body = find(sent, "PATCH", `${API}/logo`)?.body as { data: { attributes: { image: string } } };
    const png = Buffer.from(body.data.attributes.image, "base64");
    expect(png.toString("latin1", 1, 4)).toBe("PNG");
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([256, 128]);
    expect(await page.evaluate(() => Reflect.get(window, "logoRan"))).toBeUndefined();
    expect(outside).toEqual([]);
  });

  test("says so when the browser cannot draw an SVG", async ({ page }) => {
    await openStory(page, "routes-organization-settings--organization-settings");
    await page.getByLabel("Logo file").setInputFiles(file("<svg", "logo.svg"));
    await expect(page.getByRole("alert")).toHaveText(/^This file could not be converted\./u);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("is shown in the organization menu above the name when both do not fit side by side", async ({
    page,
  }) => {
    await openStory(page, "routes-organization-settings--organization-settings-with-wide-logo");
    await page.getByRole("button", { name: "Kestrel Logistics, organization" }).click();
    const menu = page.getByRole("menu");
    const logo = await menu.locator("[data-slot=logo] img").boundingBox();
    const name = await menu.getByText("Kestrel Logistics", { exact: true }).boundingBox();
    expect(name?.y).toBeGreaterThanOrEqual((logo?.y ?? 0) + (logo?.height ?? 0));
  });

  test("does not send a file that is too large", async ({ page }) => {
    const sent = recordRequests(page);
    await openStory(page, "routes-organization-settings--organization-settings");
    await page.getByLabel("Logo file").setInputFiles(file("x".repeat(1_048_577)));
    await expect(page.getByText("This file is larger than 1 MB. Choose a smaller one.")).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    expect(find(sent, "PATCH", `${API}/logo`)).toBeUndefined();
  });

  test("is shown to a member without the buttons to change it", async ({ page }) => {
    await openStory(page, "routes-organization-settings--organization-settings-with-logo-as-member");
    await expect(
      page.getByRole("figure", { name: "Current Logo" }).locator("[data-slot=logo] img").first(),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: /logo/iu })).toHaveCount(0);
  });

  test("gives way to the initials when it cannot be read", async ({ page }) => {
    await openStory(page, "routes-organization-settings--organization-settings-with-unavailable-logo");
    await expect(banner(page).locator("[data-initials=KL]")).toBeVisible();
  });
});
