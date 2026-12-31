"use client";

import { useEffect, useRef, useState } from "react";
import {
  BracesIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  FileTextIcon,
  Link2Icon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { copyText, downloadBlob, downloadTextFile } from "@/lib/download";
import { shareLinkResponseSchema, type ProjectBrief } from "@/lib/engine/schemas";
import { briefFileName, briefToJson, briefToMarkdown } from "@/lib/export/markdown";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

type CopyState = "idle" | "copied" | "error";
type PdfState = "idle" | "generating" | "done" | "error";
type ShareState = "idle" | "creating" | "ready" | "error";

function readMessage(data: unknown): string | null {
  if (data && typeof data === "object" && "message" in data) {
    const message = (data as { message?: unknown }).message;
    return typeof message === "string" ? message : null;
  }
  return null;
}

export function BriefActions({
  brief,
  encoded,
  initialShare,
}: {
  brief: ProjectBrief;
  encoded: string;
  initialShare?: { path: string; expiresAt: string };
}) {
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const [pdfState, setPdfState] = useState<PdfState>("idle");
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [shareState, setShareState] = useState<ShareState>(initialShare ? "ready" : "idle");
  const [sharePath, setSharePath] = useState<string | null>(initialShare?.path ?? null);
  const [shareExpiresAt, setShareExpiresAt] = useState<string | null>(initialShare?.expiresAt ?? null);
  const [shareCopied, setShareCopied] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");
  const resetTimer = useRef<number | null>(null);
  const pdfTimer = useRef<number | null>(null);
  const shareTimer = useRef<number | null>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
    return () => {
      if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
      if (pdfTimer.current !== null) window.clearTimeout(pdfTimer.current);
      if (shareTimer.current !== null) window.clearTimeout(shareTimer.current);
    };
  }, []);

  const shareUrl = sharePath ? `${origin}${sharePath}` : "";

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

  async function handleShare() {
    if (shareState === "creating") return;
    setShareState("creating");
    setShareError(null);
    try {
      const response = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ encoded }),
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(readMessage(data) ?? "The share link could not be created. Please try again.");
      }
      const parsed = shareLinkResponseSchema.safeParse(data);
      if (!parsed.success) {
        throw new Error("The share link came back in an unexpected shape. Please try again.");
      }
      setSharePath(parsed.data.path);
      setShareExpiresAt(parsed.data.expiresAt);
      setShareState("ready");
    } catch (cause) {
      setShareState("error");
      setShareError(
        cause instanceof Error ? cause.message : "The share link could not be created. Please try again.",
      );
    }
  }

  async function handleCopyShare() {
    if (!shareUrl) return;
    const copied = await copyText(shareUrl);
    setShareCopied(copied);
    if (copied) {
      if (shareTimer.current !== null) window.clearTimeout(shareTimer.current);
      shareTimer.current = window.setTimeout(() => setShareCopied(false), 2500);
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
    <div className="no-print flex flex-col gap-3">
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
        <Button
          type="button"
          variant="outline"
          className="h-10 px-4"
          onClick={handleShare}
          disabled={shareState === "creating" || shareState === "ready"}
        >
          {shareState === "creating" ? (
            <>
              <Spinner data-icon="inline-start" />
              Creating link…
            </>
          ) : shareState === "ready" ? (
            <>
              <CheckIcon data-icon="inline-start" />
              Share link ready
            </>
          ) : (
            <>
              <Link2Icon data-icon="inline-start" />
              Create share link
            </>
          )}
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

      {shareState === "ready" && sharePath ? (
        <div className="flex flex-col gap-2 rounded-lg border border-line bg-background p-3">
          <label htmlFor="share-link" className="text-xs font-medium text-navy">
            Shareable link — anyone with it can open this brief.
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <Input
              id="share-link"
              readOnly
              value={shareUrl || sharePath}
              onFocus={(event) => event.currentTarget.select()}
              className="h-9 min-w-0 flex-1 font-mono text-xs"
            />
            <Button type="button" variant="secondary" onClick={handleCopyShare} className="h-9 px-3">
              {shareCopied ? (
                <>
                  <CheckIcon data-icon="inline-start" />
                  Copied
                </>
              ) : (
                <>
                  <CopyIcon data-icon="inline-start" />
                  Copy link
                </>
              )}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            {shareExpiresAt
              ? `The link stays active until ${formatDate(shareExpiresAt)}.`
              : "The link stays active for six months."}
          </p>
        </div>
      ) : null}
      {shareState === "error" && shareError ? (
        <p role="alert" className="text-xs text-destructive">
          {shareError}
        </p>
      ) : null}
    </div>
  );
}
