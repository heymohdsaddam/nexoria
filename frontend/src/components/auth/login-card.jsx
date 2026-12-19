import { AlertCircle } from "lucide-react";

import GithubLoginButton from "@/components/auth/github-login-button";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export default function LoginCard({
  error,
  onRetry,
  onLogin,
  isLoading = false,
}) {
  return (
    <div className="theme-card-shadow w-full rounded-2xl border border-border bg-card p-5 sm:p-6">
      {error && (
        <Alert
          variant="destructive"
          className="mb-5 rounded-xl border-destructive/20 bg-destructive/4 px-3 py-2.5"
        >
          <AlertCircle aria-hidden="true" />
          <div>
            <AlertTitle>Sign-in couldn’t be completed</AlertTitle>
            <AlertDescription className="mt-1">
              {error}
              {onRetry && (
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="ml-1 h-auto p-0 text-current underline underline-offset-2"
                  onClick={onRetry}
                  disabled={isLoading}
                >
                  Try again
                </Button>
              )}
            </AlertDescription>
          </div>
        </Alert>
      )}

      <GithubLoginButton onClick={onLogin} isLoading={isLoading} />
      <p className="mt-4 text-center text-xs leading-relaxed text-muted-foreground">
        You’ll be redirected to GitHub to authorize access to your account.
      </p>
    </div>
  );
}
