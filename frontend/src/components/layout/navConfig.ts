import {
  CheckSquare,
  LayoutGrid,
  Shield,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

const BASE_NAV_ITEMS: readonly NavItem[] = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { to: "/tasks", label: "Tasks", icon: CheckSquare },
  { to: "/search", label: "Semantic Search", icon: Sparkles },
];

const ADMIN_NAV_ITEM: NavItem = {
  to: "/admin",
  label: "Admin",
  icon: Shield,
};

export function getNavItems(includeAdmin: boolean): readonly NavItem[] {
  return includeAdmin ? [...BASE_NAV_ITEMS, ADMIN_NAV_ITEM] : BASE_NAV_ITEMS;
}

export function cx(
  ...classes: Array<string | false | null | undefined>
): string {
  return classes.filter(Boolean).join(" ");
}
