import { useState } from "react";
import { useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  ExternalLink,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Settings,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLogout } from "@/hooks/use-auth";
import { queryKeys } from "@/lib/query-keys";

function getUserInitials(name) {
  const words = name.trim().split(/\s+/).filter(Boolean);

  if (words.length > 1) {
    return words.slice(0, 2).map((word) => word[0]).join("").toUpperCase();
  }

  return words[0]?.slice(0, 2).toUpperCase() || "?";
}

export default function UserProfileMenu({ user, showDetails = false }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const logoutMutation = useLogout();

  const username = user.githubUsername || user.login || user.username;
  const displayName = user.displayName || user.name || username || "GitHub user";
  const avatarUrl = user.avatarUrl || user.avatar_url;
  const initials = getUserInitials(
    user.displayName || user.name || username || displayName,
  );

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        navigate("/", { replace: true });
        queryClient.setQueryData(queryKeys.auth.currentUser, null);
      },
      onError: () => setOpen(true),
    });
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        className={`flex items-center rounded-full outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
          showDetails ? "w-full gap-3 p-2 text-left" : "size-10 justify-center"
        }`}
        aria-label={`Open profile menu for ${displayName}`}
        aria-busy={logoutMutation.isPending}
      >
        <Avatar size="lg">
          {avatarUrl && <AvatarImage src={avatarUrl} alt="" />}
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        {showDetails && (
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">{displayName}</span>
            {username && (
              <span className="block truncate text-xs text-muted-foreground">
                @{username}
              </span>
            )}
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="font-normal">
            <span className="block truncate font-medium text-foreground">
              {displayName}
            </span>
            {username && (
              <span className="mt-0.5 block truncate text-muted-foreground">
                @{username}
              </span>
            )}
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {username && (
          <DropdownMenuItem
            render={
              <a
                href={`https://github.com/${encodeURIComponent(username)}`}
                target="_blank"
                rel="noopener noreferrer"
              />
            }
          >
            <ExternalLink aria-hidden="true" />
            My Profile
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={() => navigate("/dashboard")}>
          <LayoutDashboard aria-hidden="true" />
          Dashboard
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate("/dashboard/settings")}>
          <Settings aria-hidden="true" />
          Settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {logoutMutation.error && (
          <p role="alert" className="px-3 py-2 text-xs text-destructive">
            {logoutMutation.error.message || "Unable to sign out. Please try again."}
          </p>
        )}
        <DropdownMenuItem
          onClick={handleLogout}
          disabled={logoutMutation.isPending}
          className="text-destructive focus:text-destructive"
        >
          {logoutMutation.isPending ? (
            <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
          ) : (
            <LogOut aria-hidden="true" />
          )}
          {logoutMutation.isPending ? "Signing out…" : "Sign Out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
