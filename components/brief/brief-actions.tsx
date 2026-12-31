"use client";

import { useEffect, useRef, useState } from "react";
import { BracesIcon, CheckIcon, CopyIcon, DownloadIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { copyText, downloadTextFile } from "@/lib/download";
import { briefFileName, briefToJson, briefToMarkdown } from "@/lib/export/markdown";
import type { ProjectBrief } from "@/lib/engine/schemas";
import { cn } from "@/lib/utils";

type CopyState = "idle" | "copied" | "error";

export function BriefActions({ brief }: { brief: ProjectBrief }) {
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const resetTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
    };
  }, []);

  async function handleCopy() {
    const copied = await copyText(briefToMarkdown(brief));
    setCopyState(copied ? "copied" : "error");
    if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => setCopyState("idle"), 2500);
  }

  return (
    <div className="no-print flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={handleCopy} className="h-10 px-4">
          {copyState === "copied" ? (
            <>
              <CheckIcon data-icon="inline-start" />
              Copied
            </>
          ) : (
            <>
              <CopyIcon data-icon="inline-start" />
              Copy Markdown
            </>
          )}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-10 px-4"
          onClick={() =>
            downloadTextFile(briefFileName(brief, "md"), briefToMarkdown(brief), "text/markdown")
          }
        >
          <DownloadIcon data-icon="inline-start" />
          Download .md
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-10 px-4"
          onClick={() => downloadTextFile(briefFileName(brief, "json"), briefToJson(brief), "application/json")}
        >
          <BracesIcon data-icon="inline-start" />
          Download .json
        </Button>
      </div>
      <p
        role="status"
        aria-live="polite"
        className={cn(
          "text-xs",
          copyState === "error" ? "text-destructive" : "text-muted-foreground",
        )}
      >
        {copyState === "copied"
          ? "Markdown copied to your clipboard."
          : copyState === "error"
            ? "Clipboard is blocked here — download the Markdown instead."
            : "Copy the full brief as Markdown, or download it as .md or .json."}
      </p>
    </div>
  );
}
