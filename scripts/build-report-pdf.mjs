/**
 * Renders docs/report/report.html to docs/report/ReqClarify-Product-Report.pdf.
 *
 *   npm run build:report-pdf
 *
 * The script fails if any A4 sheet overflows (content taller than the page) so
 * the PDF never ships with clipped text. Per-page PNG previews are written to
 * /tmp/v0-workspace/report-pages for visual review (set REPORT_PREVIEW=0 to skip).
 */
import { chromium } from "@playwright/test";
import { existsSync, mkdirSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const htmlPath = resolve("docs/report/report.html");
const pdfPath = resolve("docs/report/ReqClarify-Product-Report.pdf");
const previewDir = "/tmp/v0-workspace/report-pages";
const wantPreview = process.env.REPORT_PREVIEW !== "0";

if (!existsSync(htmlPath)) {
  console.error(`Missing report source: ${htmlPath}`);
  process.exit(1);
}

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 900, height: 1273 }, deviceScaleFactor: 1 });

try {
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(
    () => Array.from(document.images).every((img) => img.complete && img.naturalWidth > 0),
    null,
    { timeout: 20000 },
  );

  const sheets = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".page")).map((el, index) => ({
      page: index + 1,
      name: el.dataset.page ?? "",
      scrollHeight: el.scrollHeight,
      clientHeight: el.clientHeight,
    })),
  );

  const overflowing = sheets.filter((sheet) => sheet.scrollHeight > sheet.clientHeight + 1);
  console.log(`Sheets: ${sheets.length}`);
  for (const sheet of sheets) {
    const slack = sheet.clientHeight - sheet.scrollHeight;
    console.log(`  ${String(sheet.page).padStart(2)}  ${sheet.name.padEnd(22)} slack ${String(slack).padStart(4)}px`);
  }

  if (wantPreview) {
    mkdirSync(previewDir, { recursive: true });
    const pages = await page.locator(".page").all();
    for (let index = 0; index < pages.length; index += 1) {
      const file = `${previewDir}/page-${String(index + 1).padStart(2, "0")}.png`;
      await pages[index].screenshot({ path: file });
    }
    console.log(`Previews → ${previewDir}`);
  }

  if (overflowing.length > 0) {
    console.error(`Overflow on page(s): ${overflowing.map((sheet) => `${sheet.page} (${sheet.name})`).join(", ")}`);
    process.exitCode = 1;
  } else {
    await page.pdf({
      path: pdfPath,
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: "0", right: "0", bottom: "0", left: "0" },
    });
    const size = statSync(pdfPath).size;
    console.log(`PDF → ${pdfPath} (${(size / 1024).toFixed(0)} KB)`);
  }
} finally {
  await browser.close();
}
