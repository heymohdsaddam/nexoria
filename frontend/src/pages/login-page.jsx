import { useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router";
import { ArrowLeft, LoaderCircle } from "lucide-react";

import LoginCard from "@/components/auth/login-card";
import { BrandMark } from "@/components/common/brand-mark";
import { useCurrentUser } from "@/hooks/use-auth";
import { getApiUrl } from "@/lib/api";

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const { data: user, isPending, isError, refetch } = useCurrentUser();
  const [isRedirecting, setIsRedirecting] = useState(false);
  const hasOAuthError = searchParams.get("error") === "oauth_failed";

  const startLogin = () => {
    if (isRedirecting) return;
    setIsRedirecting(true);
  };

  const retryOAuth = () => {
    if (isRedirecting) return;
    setIsRedirecting(true);
    window.location.assign(getApiUrl("/oauth2/authorization/github"));
  };

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  if (isPending) {
    return (
      <section className="flex flex-1 items-center justify-center px-6 py-10" aria-live="polite">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          Checking your session…
        </div>
      </section>
    );
  }

  const error = isError
    ? "We couldn’t verify your session. Check your connection and try again."
    : hasOAuthError
      ? "GitHub authorization wasn’t completed. You can try signing in again."
      : null;

  return (
    <section className="flex flex-1 items-center justify-center px-5 py-8 sm:px-6 sm:py-10">
      <div className="w-full max-w-[420px]">
        <div className="mb-7 text-center sm:mb-8">
          <div className="relative mx-auto mb-6 grid size-20 place-items-center">
            <span
              aria-hidden="true"
              className="absolute inset-1 rounded-[1.4rem] bg-primary/20 blur-xl"
            />
            <BrandMark
              iconOnly
              className="relative"
              iconClassName="size-[76px] rounded-[1.25rem] shadow-lg shadow-primary/10"
            />
          </div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Your workspace awaits
          </p>
          <h1 className="text-[30px] font-semibold tracking-[-0.045em] sm:text-4xl">
            Welcome back.
          </h1>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            Sign in to your Nexoria workspace.
          </p>
        </div>

        <LoginCard
          error={error}
          isLoading={isRedirecting}
          onLogin={startLogin}
          onRetry={
            isError
              ? refetch
              : retryOAuth
          }
        />

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-md text-sm font-medium text-muted-foreground transition-colors motion-reduce:transition-none hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to home
          </Link>
        </div>
      </div>
    </section>
  );
}
