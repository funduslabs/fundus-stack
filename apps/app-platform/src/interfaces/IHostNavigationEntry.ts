import type { IHostNavigationChildren } from "./IHostNavigationChildren.ts";
import type { IHostNavigationCount } from "./IHostNavigationCount.ts";
import type { IHostNavigationGroup } from "./IHostNavigationGroup.ts";
import type { IHostNavigationSection } from "./IHostNavigationSection.ts";
import type { IHostTextKey } from "./IHostTextKey.ts";
import type { ILocalizedText } from "./ILocalizedText.ts";

/** The sidebar entry of a page of the host (`HOST_NAVIGATION`), or of a page of a module among them. */
export interface IHostNavigationEntry {
  /** The entry's id, unique among the host's entries. */
  readonly id: string;
  /** The sidebar group the entry is listed in. */
  readonly group: IHostNavigationGroup;
  /** Within the organization's pages, the section the entry is listed in. */
  readonly section?: IHostNavigationSection;
  /** Absolute path, e.g. `/organization/users`. */
  readonly path: string;
  /** A name of the `@fundusstack/module-sdk/components` icon set. */
  readonly icon: string;
  /** The key of its label among the host's texts, e.g. `users.title`; for a page of a module the label itself. */
  readonly label: IHostTextKey | ILocalizedText;
  /** The sub-items of the entry; with `productSettings` it hides without any. */
  readonly children?: IHostNavigationChildren;
  /** What the sidebar counts at the entry; no number without it. */
  readonly count?: IHostNavigationCount;
  /** A tenant-wide permission the entry needs (`platform.manage_users`); hiding only. */
  readonly permission?: string;
  /** Tenant-wide permissions of which the entry needs at least one; hiding only. */
  readonly anyPermission?: readonly string[];
}
