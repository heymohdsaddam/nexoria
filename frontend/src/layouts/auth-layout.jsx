import { Outlet } from "react-router";

import AuthHeader from "@/components/auth/auth-header";

export default function AuthLayout() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-background text-foreground">
      <div
        aria-hidden="true"
        className="theme-hero-background pointer-events-none absolute inset-0"
      />
      <AuthHeader />
      <main className="relative flex flex-1 flex-col">
        <Outlet />
      </main>
      <footer className="relative px-6 pb-5 pt-3 text-center text-xs text-muted-foreground">
        © Nexoria · Built for developers.
      </footer>
    </div>
  );
}
