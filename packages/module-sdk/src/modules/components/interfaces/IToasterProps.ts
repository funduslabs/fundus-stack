import type { TOAST_POSITIONS } from "../constants/TOAST_POSITIONS.ts";

/** Props of {@link Toaster}. */
export interface IToasterProps {
  /** The corner or edge of the window the toasts stack at. */
  readonly position?: keyof typeof TOAST_POSITIONS;
  /** Milliseconds a toast stays open unless it says otherwise. */
  readonly duration?: number;
  /** Word screen readers hear before the text of a toast; "Notification" in the page's language by default. */
  readonly label?: string;
  /** Accessible name of the list of toasts; `{hotkey}` is the key that focuses it. Translated by default. */
  readonly listLabel?: string;
}
