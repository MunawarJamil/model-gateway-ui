import { NavLink } from "react-router-dom";
import { useAuthStore } from "@/store";
import { isDemoAuthMode } from "@/features/auth";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Key,
  Sparkles,
  FileText,
  BriefcaseBusiness,
  Webhook,
  LogOut,
  Zap,
} from "lucide-react";

// ─── Nav items ────────────────────────────────────────────────────────────────
const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/playground", label: "Playground", icon: Sparkles },
  { to: "/templates", label: "Templates", icon: FileText },
  { to: "/api-keys", label: "API Keys", icon: Key },
  { to: "/jobs", label: "Jobs", icon: BriefcaseBusiness },
  { to: "/webhooks", label: "Webhooks", icon: Webhook },
];

interface SidebarNavProps {
  onLogout: () => void;
  // Called after a nav link is clicked so the mobile drawer can close itself.
  onNavigate?: () => void;
}

export function SidebarNav({ onLogout, onNavigate }: SidebarNavProps) {
  const user = useAuthStore((state) => state.user);

  return (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex h-14 items-center gap-2 px-4">
        <Zap className="h-5 w-5 text-primary" />
        <span className="font-semibold tracking-tight">Model Gateway</span>
      </div>

      <Separator />

      {/* Nav links */}
      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
              )
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      <Separator />

      {/* User + logout */}
      <div className="space-y-2 p-3">
        <div className="px-3 py-2">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-xs font-medium text-foreground">
              {user?.name}
            </p>
            {isDemoAuthMode && (
              <Badge variant="secondary" className="shrink-0 px-1.5 py-0 text-[10px]">
                Demo
              </Badge>
            )}
          </div>
          <p className="truncate text-xs text-muted-foreground">
            {user?.email}
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onLogout}
          className="w-full justify-start gap-3 text-muted-foreground hover:text-destructive"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>
    </div>
  );
}
