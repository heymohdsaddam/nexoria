import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

function indexStatusLabel(status) {
  if (status === "READY") return "Ready";
  if (status === "INDEXING") return "Indexing";
  if (status === "FAILED") return "Failed";
  return "Not indexed";
}

export function IndexStatusBadge({ status, className }) {
  const variant =
    status === "READY"
      ? "success"
      : status === "FAILED"
        ? "destructive"
        : status === "INDEXING"
          ? "info"
          : "secondary";

  return (
    <Badge variant={variant} className={cn(className)}>
      {status === "INDEXING" && (
        <span className="mr-1 size-1.5 animate-pulse rounded-full bg-current" />
      )}
      {indexStatusLabel(status)}
    </Badge>
  );
}
