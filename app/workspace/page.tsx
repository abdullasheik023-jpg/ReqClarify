import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WorkspaceFlow } from "@/components/workspace/workspace-flow";

export const metadata: Metadata = {
  title: "Workspace",
  description:
    "Describe a project request, answer the questions that matter, and generate a structured project brief.",
};

export default function WorkspacePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-surface">
        <WorkspaceFlow />
      </main>
      <SiteFooter />
    </>
  );
}
