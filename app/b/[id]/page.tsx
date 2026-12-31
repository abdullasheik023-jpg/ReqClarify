import type { Metadata } from "next";
import { BriefReport } from "@/components/brief/brief-report";
import { BriefUnavailable } from "@/components/brief/brief-unavailable";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { encodeBrief } from "@/lib/brief-codec";
import { getBriefLink } from "@/lib/brief-links";

export const metadata: Metadata = {
  title: "Shared project brief",
  description: "A project brief shared from ReqClarify.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function SharedBriefPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lookup = await getBriefLink(id);

  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-surface">
        {lookup.status === "found" ? (
          <BriefReport
            brief={lookup.brief}
            encoded={encodeBrief(lookup.brief)}
            sharedLink={{ path: `/b/${id}`, expiresAt: lookup.expiresAt.toISOString() }}
          />
        ) : (
          <BriefUnavailable reason={lookup.status === "missing" ? "invalid" : lookup.status} />
        )}
      </main>
      <SiteFooter />
    </>
  );
}
