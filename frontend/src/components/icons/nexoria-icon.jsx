import { cn } from "@/lib/utils";

export function NexoriaIcon({ className, ...props }) {
  return (
    <svg
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={cn("shrink-0 text-black dark:text-white", className)}
      {...props}
    >
      <path
        d="M18 46V18L46 46V18"
        stroke="currentColor"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
