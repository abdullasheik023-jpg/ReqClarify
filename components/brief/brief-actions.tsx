"use client";

import { useEffect, useRef, useState } from "react";
import { BracesIcon, CheckIcon, CopyIcon, DownloadIcon, FileTextIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { copyText, downloadBlob, downloadTextFile } from "@/lib/download";
import { briefFileName, briefToJson, briefToMarkdown } from "@/lib/export/markdown";
import type { ProjectBrief } from "@/lib/engine/schemas";
import { cn } from "@/lib/utils";

type CopyState = "idle" | "copied" | "error";
type PdfState = "idle" | "generating" | "done" | "error";

export function BriefActions({ brief }: { brief: ProjectBrief }) {
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const [pdfState, setPdfState] = useState<PdfState>("idle");
  const [pdfError, setPdfError] = useState<string | null>(null);
  const resetTimer = useRef<number | null>(null);
  const pdfTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
      if (pdfTimer.current !== null) window.clearTimeout(pdfTimer.current);
    };
  }, []);

  async function handleCopy() {
    const copied = await copyText(briefToMarkdown(brief));
    setCopyState(copied ? "copied" : "error");
    if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => setCopyState("idle"), 2500);
  }

  async function handlePdf() {
    if (pdfState === "generating") return;
    setPdfState("generating");
    setPdfError(null);
    if (pdfTimer.current !== null) window.clearTimeout(pdfTimer.current);
    try {
      const { buildPdfReport } = await import("@/lib/export/pdf");
      const { doc, fileName } = buildPdfReport(brief);
      const blob = doc.output("blob");
      if (!blob || blob.size < 1000) throw new Error("Generated PDF was empty");
      downloadBlob(fileName, blob);
      setPdfState("done");
      pdfTimer.current = window.setTimeout(() => setPdfState("idle"), 4000);
    } catch (cause) {
      console.error("[reqclarify] PDF report generation failed:", cause);
      setPdfState("error");
      setPdfError(
        "The PDF report could not be generated. Please try again, or download the Markdown version instead.",
      );
    }
  }

  const statusText = (() => {
    if (pdfState === "generating") return "Building your PDF report…";
    if (pdfState === "error") return pdfError ?? "The PDF report could not be generated.";
    if (pdfState === "done") return "PDF report downloaded — check your downloads folder.";
    if (copyState === "copied") return "Markdown copied to your clipboard.";
    if (copyState === "error") return "Clipboard is blocked here — download the Markdown instead.";
    return "Download the final PDF report, or export the same brief as Markdown or JSON.";
  })();

  return (
    <div className="no-print flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="lg"
          onClick={handlePdf}
          disabled={pdfState === "generating"}
          className="h-11 px-5 shadow-sm"
        >
          {pdfState === "generating" ? (
            <>
              <Spinner data-icon="inline-start" />
              Building PDF…
            </>
          ) : (
            <>
              <FileTextIcon data-icon="inline-start" />
              Download Final Report (PDF)
            </>
          )}
        </Button>
        <Button type="button" variant="outline" onClick={handleCopy} className="h-10 px-4">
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
          onClick={() =>
            downloadTextFile(briefFileName(brief, "json"), briefToJson(brief), "application/json")
          }
        >
          <BracesIcon data-icon="inline-start" />
          Download .json
        </Button>
      </div>
      <p
        role={pdfState === "error" ? "alert" : "status"}
        aria-live="polite"
        className={cn(
          "text-xs",
          pdfState === "error" || copyState === "error" ? "text-destructive" : "text-muted-foreground",
        )}
      >
        {statusText}
      </p>
    </div>
  );
}
