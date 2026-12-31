import Link from "next/link";
import { ClockAlertIcon, FileQuestionIcon, RefreshCwIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export type BriefUnavailableReason = "invalid" | "expired" | "unavailable";

const COPY: Record<BriefUnavailableReason, { title: string; description: string }> = {
  invalid: {
    title: "This brief link is incomplete",
    description:
      "Briefs travel inside the report link itself, so there is nothing to display for this address. Start a new brief and you'll get a fresh link you can share.",
  },
  expired: {
    title: "This share link has expired",
    description:
      "Share links stay live for six months. Start a new brief to generate a fresh link, or ask the person who shared it for a new one.",
  },
  unavailable: {
    title: "This shared brief could not be loaded",
    description:
      "The link may still be valid. Reload the page in a moment, or start a new brief if it keeps failing.",
  },
};

export function BriefUnavailable({ reason = "invalid" }: { reason?: BriefUnavailableReason }) {
  const { title, description } = COPY[reason];
  const Icon = reason === "expired" ? ClockAlertIcon : reason === "unavailable" ? RefreshCwIcon : FileQuestionIcon;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col px-4 py-16 sm:px-6 lg:py-24">
      <Empty className="border border-dashed border-line bg-background px-6 py-16">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Icon />
          </EmptyMedia>
          <EmptyTitle className="text-navy">{title}</EmptyTitle>
          <EmptyDescription>{description}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild size="lg" className="h-11 px-5">
            <Link href="/workspace">Start a new brief</Link>
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  );
}
