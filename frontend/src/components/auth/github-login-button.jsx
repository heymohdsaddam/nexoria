import { useState } from "react";
import { GithubLogoIcon } from "@phosphor-icons/react";
import { ArrowUpRight, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getApiUrl } from "@/lib/api";

export default function GithubLoginButton({
  className = "w-full",
  onClick,
  isLoading: controlledLoading,
}) {
  const [internalLoading, setInternalLoading] = useState(false);
  const isLoading = controlledLoading ?? internalLoading;

  const startLogin = () => {
    if (isLoading) return;
    setInternalLoading(true);
    onClick?.();
    window.location.assign(getApiUrl("/oauth2/authorization/github"));
  };

  return (
    <Button
      className={`theme-primary-glow h-12 justify-between rounded-full bg-primary px-4 font-semibold text-primary-foreground transition-colors hover:bg-primary-hover active:bg-primary-hover/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card ${className}`}
      onClick={startLogin}
      disabled={isLoading}
      aria-busy={isLoading}
    >
      <span className="flex items-center gap-3">
        {isLoading ? (
          <LoaderCircle className="size-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
        ) : (
          <GithubLogoIcon className="size-5" aria-hidden="true" />
        )}
        {isLoading ? "Connecting to GitHub…" : "Continue with GitHub"}
      </span>
      {!isLoading && <ArrowUpRight className="size-4" aria-hidden="true" />}
    </Button>
  );
}
