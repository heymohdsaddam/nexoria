import { useState } from "react";
import { Menu } from "lucide-react";
import { Link, NavLink, Outlet } from "react-router";

import { BrandMark } from "@/components/common/brand-mark";
import UserProfileMenu from "@/components/common/user-profile-menu";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/ui/mode-toggle";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useCurrentUser } from "@/hooks/use-auth";
import { dashboardNav } from "@/lib/dashboard-nav";

function NavigationPanel({ user, onNavigate }) {
  return (
    <div className="flex h-full flex-col gap-6 p-3 md:p-4">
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
              `focus-ring transition-smooth flex items-center gap-3 rounded-full px-3 py-2 text-sm ${
                isActive
                  ? "theme-nav-active bg-sidebar-accent font-medium text-sidebar-accent-foreground"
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
        <div className="flex items-center justify-between gap-3">
          <UserProfileMenu user={user} showDetails />
          <ModeToggle />
        </div>
      </div>
    </div>
  );
}

export default function AppShell() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { data: user } = useCurrentUser();

  const panelProps = {
    user,
    onNavigate: () => setMobileMenuOpen(false),
  };

  return (
    <div className="flex min-h-svh gap-2 bg-background p-2 text-foreground md:gap-3 md:p-3">
      <aside className="surface-island sticky top-2 hidden h-[calc(100svh-1.5rem)] w-64 shrink-0 bg-sidebar text-sidebar-foreground md:block">
        <NavigationPanel {...panelProps} />
      </aside>

      <div className="surface-island flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center gap-3 border-b border-border px-3 md:hidden">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger
              render={
                <Button variant="outline" size="icon" aria-label="Open navigation">
                  <Menu className="size-4" aria-hidden="true" />
                </Button>
              }
            />
            <SheetContent side="left" className="rounded-r-2xl border-r border-border bg-sidebar p-0">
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
