import { afterEach, describe, expect, it } from "vitest";
import { downloadBlob, downloadTextFile } from "@/lib/download";
import { pdfFileName } from "@/lib/export/pdf";
import { HOME_AUTOMATION_INPUT, makeBrief } from "./helpers";

interface AnchorStub {
  href: string;
  download: string;
  rel: string;
  click: () => void;
  remove: () => void;
}

const globals = globalThis as unknown as Record<string, unknown>;
const originalDocument = globals.document;
const originalWindow = globals.window;
const originalCreateObjectURL = URL.createObjectURL;
const originalRevokeObjectURL = URL.revokeObjectURL;

afterEach(() => {
  globals.document = originalDocument;
  globals.window = originalWindow;
  URL.createObjectURL = originalCreateObjectURL;
  URL.revokeObjectURL = originalRevokeObjectURL;
});

function stubBrowser() {
  const clicks: { href: string; filename: string }[] = [];
  let appended = 0;
  let removed = 0;
  const anchor: AnchorStub = {
    href: "",
    download: "",
    rel: "",
    click() {
      clicks.push({ href: anchor.href, filename: anchor.download });
    },
    remove() {
      removed += 1;
    },
  };
  globals.document = {
    createElement: (tag: string) => {
      expect(tag).toBe("a");
      return anchor;
    },
    body: {
      appendChild: () => {
        appended += 1;
      },
    },
  };
  globals.window = { setTimeout: () => 0 };
  URL.createObjectURL = () => "blob:reqclarify-test";
  URL.revokeObjectURL = () => {};
  return { anchor, clicks, counts: () => ({ appended, removed }) };
}

describe("PDF download behavior", () => {
  it("downloads the report with the meaningful ReqClarify filename", () => {
    const { brief } = makeBrief(HOME_AUTOMATION_INPUT);
    const filename = pdfFileName(brief);
    expect(filename).toBe("ReqClarify_Smart_AI_Home_Automation_Report.pdf");

    const { anchor, clicks, counts } = stubBrowser();
    const blob = new Blob(["%PDF-1.7 test"], { type: "application/pdf" });
    downloadBlob(filename, blob);

    expect(clicks).toEqual([{ href: "blob:reqclarify-test", filename }]);
    expect(anchor.rel).toBe("noopener");
    expect(counts()).toEqual({ appended: 1, removed: 1 });
  });

  it("downloads Markdown and JSON as text files", () => {
    const { anchor, clicks } = stubBrowser();
    downloadTextFile("brief.md", "# Brief", "text/markdown");
    downloadTextFile("brief.json", "{}", "application/json");
    expect(clicks.map((click) => click.filename)).toEqual(["brief.md", "brief.json"]);
    expect(anchor.href).toBe("blob:reqclarify-test");
  });
});
