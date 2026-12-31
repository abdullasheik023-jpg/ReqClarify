import Link from "next/link";
import { FileCheck2Icon } from "lucide-react";
import { cn } from "@/lib/utils";

export function BrandMark({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link href="/" aria-label="ReqClarify home" className="flex w-fit items-center gap-2.5 rounded-md">
      <span
        aria-hidden
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-lg",
          inverted ? "bg-background text-navy" : "bg-navy text-background",
        )}
      >
        <FileCheck2Icon className="size-4.5" />
      </span>
      <span
        className={cn(
          "font-heading text-[1.05rem] font-semibold tracking-tight",
          inverted ? "text-background" : "text-navy",
        )}
      >
        ReqClarify
      </span>
    </Link>
  );
}
