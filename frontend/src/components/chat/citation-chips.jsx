import { ExternalLink, FileCode2 } from "lucide-react";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export function CitationChips({ citations = [], repository }) {
  if (!Array.isArray(citations) || citations.length === 0) return null;

  const fullName = repository?.fullName;
  const branch = repository?.defaultBranch || "main";

  return (
    <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Source citations">
      {citations.map((citation, index) => {
        if (!citation?.filePath) return null;

        const startLine = Number.isInteger(citation.startLine) ? citation.startLine : null;
        const endLine = Number.isInteger(citation.endLine) ? citation.endLine : null;
        const lineLabel = startLine
          ? endLine && endLine !== startLine
            ? `L${startLine}-L${endLine}`
            : `L${startLine}`
          : "";
        const visiblePath = citation.filePath.split("/").pop();
        const githubUrl =
          fullName && startLine
            ? `https://github.com/${fullName}/blob/${encodeURIComponent(branch)}/${citation.filePath.split("/").map(encodeURIComponent).join("/")}${endLine && endLine !== startLine ? `#L${startLine}-L${endLine}` : `#L${startLine}`}`
            : null;

        const chip = (
          <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-border bg-muted/70 px-2 py-1 text-xs text-muted-foreground">
            {githubUrl ? <ExternalLink className="size-3 shrink-0" /> : <FileCode2 className="size-3 shrink-0" />}
            <span className="max-w-52 truncate">{visiblePath}{lineLabel ? `:${lineLabel.replaceAll("L", "")}` : ""}</span>
          </span>
        );

        return (
          <Tooltip key={`${citation.filePath}-${startLine}-${index}`}>
            <TooltipTrigger
              render={
                githubUrl ? (
                  <a href={githubUrl} target="_blank" rel="noopener noreferrer">
                    {chip}
                  </a>
                ) : (
                  <span>{chip}</span>
                )
              }
            />
            <TooltipContent>{citation.filePath}{lineLabel ? ` · ${lineLabel}` : ""}</TooltipContent>
          </Tooltip>
        );
      })}
    </div>
  );
}
