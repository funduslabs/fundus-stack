import type AxeCore from "axe-core";

/** What a module test reads of Storybook's preview (`iframe.html`), an internal of Storybook 10. */
export interface IStorybookPreview {
  /** The stories being rendered, with the phase each is in. */
  readonly storyRenders: readonly { readonly id: string; readonly phase?: string }[];
  /** The current args of every story. */
  readonly storyStoreValue?: {
    readonly args: { get(storyId: string): Record<string, unknown> | undefined };
  };
  /** The channel between Storybook's manager and preview, on which the controls update args. */
  readonly channel: {
    emit(event: string, payload: unknown): void;
    on(event: string, listener: (payload?: { message?: string }) => void): void;
    off(event: string, listener: (payload?: { message?: string }) => void): void;
  };
}

declare global {
  interface Window {
    /** Storybook's preview, set by `iframe.html`. */
    readonly __STORYBOOK_PREVIEW__?: IStorybookPreview;
    /** axe-core, injected by `expectAccessible`. */
    readonly axe?: typeof AxeCore;
  }
}
