import { Spinner } from "@/components/ui/spinner";
import { useCurrentUser } from "@/hooks/use-auth";
import { Navigate, Outlet, useLocation } from "react-router";

export default function ProtectedLayout() {
  const location = useLocation();
  const { data: user, isPending, isError, error, refetch } = useCurrentUser();

  if (isPending) {
    return (
      <div className="flex min-h-svh items-center justify-center gap-3 text-muted-foreground">
        <Spinner />
        <span>Checking your session…</span>
      </div>
    );
  }

  if (isError) {
    return (
      <main className="flex min-h-svh flex-col items-center justify-center gap-3 p-6 text-center">
        <h1 className="text-xl font-semibold">Unable to verify your session</h1>
        <p className="max-w-md text-sm text-muted-foreground">
          {error.message || "A network or server error prevented session verification."}
        </p>
        <button
          type="button"
          className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          onClick={() => refetch()}
        >
          Try again
        </button>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
