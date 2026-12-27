import type { ISupportPluginProps } from "@fundusstack/module-sdk";

/** Props of `SupportContent`. */
export type ISupportContentProps = Pick<ISupportPluginProps, "variant" | "request" | "onClose" | "path">;
