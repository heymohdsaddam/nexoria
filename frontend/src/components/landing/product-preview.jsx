import {
  ArrowUp,
  Check,
  ChevronDown,
  FileCode2,
  Folder,
  MoreHorizontal,
  Search,
  Sparkles,
} from "lucide-react";
import { GithubLogoIcon } from "@phosphor-icons/react";

import { NexoriaIcon } from "@/components/icons/nexoria-icon";

const files = [
  { name: "src", kind: "folder", depth: 0 },
  { name: "auth", kind: "folder", depth: 1 },
  { name: "AuthController.java", kind: "file", depth: 2, active: true },
  { name: "SecurityConfig.java", kind: "file", depth: 2 },
  { name: "services", kind: "folder", depth: 1 },
  { name: "UserService.java", kind: "file", depth: 2 },
  { name: "application.yml", kind: "file", depth: 0 },
];

export default function ProductPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[650px]">
      <div aria-hidden="true" className="absolute -inset-8 rounded-[2rem] bg-[radial-gradient(ellipse_at_center,var(--brand-indigo)_0%,transparent_68%)] opacity-15 blur-2xl dark:opacity-20" />
      <div className="relative overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xl shadow-slate-950/10 dark:shadow-black/30">
        <div className="flex items-center justify-between gap-3 border-b border-border/80 px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-foreground">
              <GithubLogoIcon className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">acme / storefront-api</p>
              <p className="text-[11px] text-muted-foreground">Repository workspace</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            Indexed · demo
          </div>
        </div>

        <div className="grid min-h-[350px] grid-cols-[132px_minmax(0,1fr)] sm:grid-cols-[190px_minmax(0,1fr)]">
          <aside className="border-r border-border/80 bg-muted/25 px-2 py-4 sm:px-3" aria-label="Illustrative repository file explorer">
            <div className="mb-3 flex items-center justify-between px-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Explorer <MoreHorizontal className="size-3.5" aria-hidden="true" />
            </div>
            <div className="space-y-0.5">
              {files.map((file) => (
                <div
                  key={file.name}
                  className={`flex min-w-0 items-center gap-1.5 rounded-md py-1.5 pr-1 text-[10px] sm:gap-2 sm:text-[11px] ${file.active ? "bg-primary/10 font-medium text-foreground" : "text-muted-foreground"}`}
                  style={{ paddingLeft: `${6 + file.depth * 9}px` }}
                >
                  {file.kind === "folder" ? (
                    <>
                      <ChevronDown className="size-3 shrink-0" aria-hidden="true" />
                      <Folder className="size-3 shrink-0 text-amber-500" aria-hidden="true" />
                    </>
                  ) : (
                    <FileCode2 className={`size-3 shrink-0 ${file.active ? "text-primary" : ""}`} aria-hidden="true" />
                  )}
                  <span className="truncate">{file.name}</span>
                </div>
              ))}
            </div>
          </aside>

          <section className="flex min-w-0 flex-col">
            <div className="flex items-center justify-between border-b border-border/70 px-3 py-2.5 sm:px-4">
              <div className="flex min-w-0 items-center gap-2 text-[10px] text-muted-foreground">
                <Search className="size-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">Ask about this repository</span>
              </div>
              <MoreHorizontal className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </div>

            <div className="flex flex-1 flex-col gap-3 px-3 py-4 sm:gap-4 sm:px-4">
              <div className="ml-auto max-w-[92%] rounded-xl rounded-tr-sm bg-primary/10 px-3 py-2.5 text-[11px] leading-relaxed text-foreground sm:text-xs">
                How does authentication work in this project?
              </div>

              <div className="flex items-start gap-2">
                <NexoriaIcon className="mt-0.5 size-6 shrink-0 rounded-md" />
                <div className="min-w-0 space-y-2.5">
                  <div className="text-[11px] leading-relaxed text-foreground/90 sm:text-xs">
                    GitHub OAuth handles sign-in. Spring Security redirects users to GitHub, then the callback creates a session for the authenticated account.
                  </div>
                  <div className="overflow-hidden rounded-lg border border-border/80 bg-muted/50">
                    <div className="flex items-center justify-between border-b border-border/70 px-2.5 py-1.5">
                      <span className="text-[9px] font-medium text-muted-foreground">SecurityConfig.java</span>
                      <span className="text-[9px] text-muted-foreground">Java</span>
                    </div>
                    <pre className="overflow-x-auto px-2.5 py-2 text-[9px] leading-relaxed sm:text-[10px]"><code><span className="text-violet-600 dark:text-violet-300">http</span><span className="text-foreground">.</span><span className="text-sky-700 dark:text-sky-300">oauth2Login</span><span className="text-foreground">(</span>{'\n'}<span className="text-foreground">  </span><span className="text-violet-600 dark:text-violet-300">oauth</span><span className="text-foreground"> -&gt; </span><span className="text-violet-600 dark:text-violet-300">oauth</span><span className="text-foreground">.</span><span className="text-sky-700 dark:text-sky-300">successHandler</span><span className="text-foreground">(handler)</span>{'\n'}<span className="text-foreground">);</span></code></pre>
                  </div>
                  <div className="flex flex-wrap gap-1.5" aria-label="Illustrative source citations">
                    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2 py-1 text-[9px] text-muted-foreground">
                      <FileCode2 className="size-3" aria-hidden="true" /> SecurityConfig.java
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2 py-1 text-[9px] text-muted-foreground">
                      <FileCode2 className="size-3" aria-hidden="true" /> OAuthController.java
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-3 pb-3 sm:px-4 sm:pb-4">
              <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background px-3 py-2.5">
                <span className="truncate text-[10px] text-muted-foreground">Ask a follow-up question…</span>
                <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
                  <ArrowUp className="size-3.5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-2 text-center text-[9px] text-muted-foreground">Illustrative product preview · sample repository and response</p>
            </div>
          </section>
        </div>
      </div>
      <div className="absolute -bottom-4 left-4 hidden items-center gap-2 rounded-xl border border-border/80 bg-card px-3 py-2 text-[11px] shadow-lg sm:flex">
        <span className="flex size-6 items-center justify-center rounded-md bg-primary/10 text-primary"><Sparkles className="size-3.5" aria-hidden="true" /></span>
        <span className="font-medium">Grounded in your code</span>
        <Check className="size-3.5 text-emerald-500" aria-hidden="true" />
      </div>
    </div>
  );
}
