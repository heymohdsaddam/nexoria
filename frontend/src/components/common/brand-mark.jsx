import { NexoriaIcon } from "@/components/icons/nexoria-icon";
import { cn } from "@/lib/utils";

export function BrandMark({
  className,
  iconClassName,
  textClassName,
  iconOnly = false,
  ...props
}) {
  return (
    <div
      className={cn("inline-flex items-center gap-2.5", className)}
      {...props}
    >
      <NexoriaIcon className={cn("size-10", iconClassName)} />

      {iconOnly ? (
        <span className="sr-only">Nexoria</span>
      ) : (
        <span
          className={cn(
            "text-2xl font-semibold tracking-tight text-foreground",
            textClassName,
          )}
        >
          nexoria
        </span>
      )}
    </div>
  );
}
