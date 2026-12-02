import {
  Activity,
  AppWindow,
  Archive,
  Bell,
  Book,
  BookOpen,
  Bot,
  Box,
  Briefcase,
  Bug,
  Building2,
  Calendar,
  ChartBar,
  ChartLine,
  ChartPie,
  Circle,
  CircleCheck,
  ClipboardList,
  Cloud,
  Code,
  Cpu,
  Database,
  FileText,
  Files,
  Flag,
  Folder,
  Gauge,
  GitBranch,
  Globe,
  History,
  House,
  Inbox,
  KeyRound,
  Layers,
  LayoutDashboard,
  Link,
  List,
  Lock,
  type LucideProps,
  Mail,
  MessageSquare,
  Network,
  Package,
  Plug,
  Puzzle,
  ScrollText,
  Search,
  Server,
  Settings,
  Shield,
  ShieldCheck,
  Sparkles,
  Tag,
  Terminal,
  User,
  Users,
  Webhook,
  Workflow,
  Wrench,
  Zap,
} from "lucide-react";
import type { ComponentType } from "react";

/**
 * The icon set of `@funduslabs/ui`: the names a product manifest may give
 * its navigation entries (`icon` in ADR G-0016 §6). Names are kebab-case
 * and stable; adding one is a minor change, removing one a major change.
 */
export const navigationIcons = {
  activity: Activity,
  "app-window": AppWindow,
  archive: Archive,
  bell: Bell,
  book: Book,
  "book-open": BookOpen,
  bot: Bot,
  box: Box,
  briefcase: Briefcase,
  bug: Bug,
  building: Building2,
  calendar: Calendar,
  "chart-bar": ChartBar,
  "chart-line": ChartLine,
  "chart-pie": ChartPie,
  "circle-check": CircleCheck,
  "clipboard-list": ClipboardList,
  cloud: Cloud,
  code: Code,
  cpu: Cpu,
  database: Database,
  "file-text": FileText,
  files: Files,
  flag: Flag,
  folder: Folder,
  gauge: Gauge,
  "git-branch": GitBranch,
  globe: Globe,
  history: History,
  home: House,
  inbox: Inbox,
  key: KeyRound,
  layers: Layers,
  "layout-dashboard": LayoutDashboard,
  link: Link,
  list: List,
  lock: Lock,
  mail: Mail,
  "message-square": MessageSquare,
  network: Network,
  package: Package,
  plug: Plug,
  puzzle: Puzzle,
  "scroll-text": ScrollText,
  search: Search,
  server: Server,
  settings: Settings,
  shield: Shield,
  "shield-check": ShieldCheck,
  sparkles: Sparkles,
  tag: Tag,
  terminal: Terminal,
  user: User,
  users: Users,
  webhook: Webhook,
  workflow: Workflow,
  wrench: Wrench,
  zap: Zap,
} as const satisfies Record<string, ComponentType<LucideProps>>;

/** A name of the icon set, e.g. `server`. */
export type NavigationIconName = keyof typeof navigationIcons;

/** Whether a name belongs to the icon set. */
export function isNavigationIconName(name: string): name is NavigationIconName {
  return Object.hasOwn(navigationIcons, name);
}

export interface NavigationIconProps extends Omit<LucideProps, "ref"> {
  /** A name of the icon set; an unknown name shows a neutral circle. */
  name: string;
}

/**
 * An icon of the set by name, decorative (`aria-hidden`): the navigation
 * entry next to it carries the text.
 */
export function NavigationIcon({ name, ...props }: NavigationIconProps) {
  const Icon = isNavigationIconName(name) ? navigationIcons[name] : Circle;
  return <Icon aria-hidden="true" data-icon={name} {...props} />;
}
