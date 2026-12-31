import Link from "next/link";
import { FileQuestionIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export function BriefUnavailable() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col px-4 py-16 sm:px-6 lg:py-24">
      <Empty className="border border-dashed border-line bg-background px-6 py-16">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FileQuestionIcon />
          </EmptyMedia>
          <EmptyTitle className="text-navy">This brief link is incomplete</EmptyTitle>
          <EmptyDescription>
            Briefs travel inside the report link itself, so there is nothing to display for this
            address. Start a new brief and you&apos;ll get a fresh link you can share.
          </EmptyDescription>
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
