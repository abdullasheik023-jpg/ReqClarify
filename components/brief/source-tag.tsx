import { Badge } from "@/components/ui/badge";
import type { Attribution } from "@/lib/engine/schemas";
import { SOURCE_LABELS } from "@/lib/format";
import { cn } from "@/lib/utils";

const SOURCE_STYLES: Record<Attribution, string> = {
  input: "border-navy bg-navy text-primary-foreground",
  answer: "border-brand/25 bg-brand-tint text-brand-strong",
  inferred: "border-brand/40 bg-background text-brand-strong",
  assumed: "border-dashed border-input bg-transparent text-muted-foreground",
  unspecified: "border-dashed border-input bg-transparent text-muted-foreground",
};

export function SourceTag({ source, className }: { source: Attribution; className?: string }) {
  return (
    <Badge
      variant="outline"
      className={cn("h-5 rounded-sm px-1.5 text-[11px] font-medium", SOURCE_STYLES[source], className)}
    >
      {SOURCE_LABELS[source]}
    </Badge>
  );
}
