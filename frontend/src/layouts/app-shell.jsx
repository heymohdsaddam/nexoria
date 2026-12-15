import { useState } from "react";
import { Menu } from "lucide-react";
import { Link, NavLink, Outlet, useNavigate } from "react-router";

import { BrandMark } from "@/components/common/brand-mark";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/ui/mode-toggle";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useCurrentUser, useLogout } from "@/hooks/use-auth";
import { dashboardNav } from "@/lib/dashboard-nav";

function UserProfile({ user }) {
  const name = user?.name || user?.login || user?.username || "GitHub user";
  const username = user?.login || user?.username;
  const avatar = user?.avatar_url || user?.avatarUrl;

  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar>
        {avatar && <AvatarImage src={avatar} alt="" />}
        <AvatarFallback>{name.slice(0, 1).toUpperCase()}</AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">{name}</p>
        {username && (
          <p className="truncate text-xs text-muted-foreground">@{username}</p>
        )}
      </div>
    </div>
  );
}

function NavigationPanel({ user, onNavigate, logout, isLoggingOut, logoutError }) {
  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <Link to="/" onClick={onNavigate} aria-label="Nexoria home">
        <BrandMark />
      </Link>

      <nav aria-label="Dashboard" className="space-y-1">
        {dashboardNav.map(({ label, to, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                isActive
                  ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                  : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              }`
            }
          >
            <Icon className="size-4" aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto space-y-4">
        {logoutError && (
          <p role="alert" className="text-sm text-destructive">
            {logoutError}
          </p>
        )}
        <div className="flex items-center justify-between gap-3">
          <UserProfile user={user} />
          <ModeToggle />
        </div>
        <Button
          className="w-full"
          variant="outline"
          onClick={logout}
          disabled={isLoggingOut}
        >
          {isLoggingOut ? "Signing out…" : "Sign out"}
        </Button>
      </div>
    </div>
  );
}

export default function AppShell() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { data: user } = useCurrentUser();
  const logoutMutation = useLogout();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => navigate("/", { replace: true }),
    });
  };

  const panelProps = {
    user,
    onNavigate: () => setMobileMenuOpen(false),
    logout: handleLogout,
    isLoggingOut: logoutMutation.isPending,
    logoutError: logoutMutation.error?.message,
  };

  return (
    <div className="flex min-h-svh bg-background text-foreground">
      <aside className="hidden w-64 shrink-0 border-r bg-sidebar text-sidebar-foreground md:block">
        <NavigationPanel {...panelProps} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center gap-3 border-b px-4 md:hidden">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger
              render={
                <Button variant="outline" size="icon" aria-label="Open navigation">
                  <Menu className="size-4" aria-hidden="true" />
                </Button>
              }
            />
            <SheetContent side="left" className="p-0">
              <SheetTitle className="sr-only">Nexoria navigation</SheetTitle>
              <NavigationPanel {...panelProps} />
            </SheetContent>
          </Sheet>
          <Link to="/" className="shrink-0" aria-label="Nexoria home">
            <BrandMark iconClassName="size-7" />
          </Link>
          <span className="text-sm text-muted-foreground">workspace</span>
        </header>

        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
