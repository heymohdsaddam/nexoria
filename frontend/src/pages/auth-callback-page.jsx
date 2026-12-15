import { Navigate } from "react-router";
import { AlertCircle } from "lucide-react";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useCurrentUser } from "@/hooks/use-auth";

export default function AuthCallbackPage() {
  const { data: user, isPending, isError, refetch } = useCurrentUser();

  if (isPending) {
    return (
      <div className="flex flex-1 items-center justify-center gap-3 text-muted-foreground">
        <Spinner />
        <span>Completing sign-in…</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-1 items-center justify-center px-5 py-10">
        <Alert variant="destructive" className="max-w-md">
          <AlertCircle aria-hidden="true" />
          <div>
            <AlertTitle>Unable to verify your session</AlertTitle>
            <AlertDescription className="mt-1">
              We couldn’t complete sign-in. Please check your connection and try again.
            </AlertDescription>
            <Button
              variant="link"
              className="mt-2 h-auto p-0 text-current"
              onClick={() => refetch()}
            >
              Try again
            </Button>
          </div>
        </Alert>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login?error=oauth_failed" replace />;
  }

  return <Navigate to="/dashboard" replace />;
}
