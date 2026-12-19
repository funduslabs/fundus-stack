import type { Locator, Page } from "playwright/test";

/**
 * The toasts on screen. Radix copies each toast's text into a visually hidden
 * live region for a second ("Notification …") so screen readers announce it;
 * a text search across the page would find the toast twice meanwhile.
 * @param page The test's page.
 * @returns The toasts, without their announcement.
 */
export const toasts = (page: Page): Locator => page.locator('[data-slot="toast"]');
