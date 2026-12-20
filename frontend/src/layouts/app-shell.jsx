import { Menu } from "lucide-react";
import { useState } from "react";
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
    <div className="flex h-full min-h-0 flex-col gap-5 px-3 py-4">
      {/* Brand identity */}
      <Link
        to="/"
        onClick={onNavigate}
        aria-label="Nexoria home"
        className="focus-ring block rounded-md px-1 py-1"
      >
        <BrandMark />
      </Link>

      {/* Workspace navigation */}
      <section className="space-y-3">
        <div className="px-2.5 text-[10px] font-semibold uppercase leading-none tracking-[0.16em] text-muted-foreground">
          Workspace
        </div>

        <nav aria-label="Dashboard" className="flex flex-col gap-1.5">
          {dashboardNav.map(({ label, to, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onNavigate}
              className={({ isActive }) =>
                `focus-ring group relative flex min-h-11 items-center
                gap-3 rounded-md border border-transparent px-3 py-2.5 text-sm
                transition-colors duration-[180ms] ease-out
                motion-reduce:transition-none
                ${
                  isActive
                    ? `theme-nav-active
                       bg-sidebar-accent
                       font-semibold
                       text-sidebar-accent-foreground
                       `
                    : `bg-transparent
                       font-medium
                       text-muted-foreground
                       hover:bg-sidebar-accent/70
                       hover:text-sidebar-accent-foreground
                       `
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`size-4.5 shrink-0
                      transition-colors duration-200
                      motion-reduce:transition-none
                      ${
                        isActive
                          ? "text-sidebar-accent-foreground"
                          : "text-muted-foreground group-hover:text-sidebar-accent-foreground"
                      }`}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />

                  <span className="min-w-0 flex-1 truncate tracking-[-0.01em]">
                    {label}
                  </span>

                  {/* Active navigation indicator */}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="h-4 w-0.75 shrink-0 rounded-full bg-primary/80"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </section>

      {/* Account and appearance controls */}
      <div className="mt-auto">
        <div className="mb-3 h-px bg-sidebar-border" />

        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <UserProfileMenu user={user} showDetails />
          </div>

          <div className="shrink-0">
            <ModeToggle />
          </div>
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
    <div className="nexoria-app-frame flex h-dvh min-h-0 overflow-hidden text-foreground">
      <aside className="hidden h-full min-h-0 w-64 shrink-0 border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:block">
        <NavigationPanel {...panelProps} />
      </aside>

      <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-3 md:hidden">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Open navigation"
                >
                  <Menu className="size-4" aria-hidden="true" />
                </Button>
              }
            />
            <SheetContent
              side="left"
              className="border-r border-border bg-sidebar p-0"
            >
              <SheetTitle className="sr-only">Nexoria navigation</SheetTitle>
              <NavigationPanel {...panelProps} />
            </SheetContent>
          </Sheet>
          <Link to="/" className="shrink-0" aria-label="Nexoria home">
            <BrandMark iconClassName="size-7" />
          </Link>
          <span className="text-sm text-muted-foreground">workspace</span>
        </header>

        <main className="nexoria-main-content min-h-0 min-w-0 flex-1 overflow-hidden bg-background">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
