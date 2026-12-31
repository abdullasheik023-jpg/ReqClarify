import { jsPDF } from "jspdf";
import { dimensionLabel } from "@/lib/engine/dimensions";
import type { Attribution, FindingStatus, ProjectBrief } from "@/lib/engine/schemas";
import { withArticle } from "@/lib/engine/text";
import { formatDate, reportFileStem } from "@/lib/format";

/* -------------------------------------------------------------------------- */
/* Layout constants                                                            */
/* -------------------------------------------------------------------------- */

export const PDF_PAGE_WIDTH = 595.28;
export const PDF_PAGE_HEIGHT = 841.89;
const MARGIN_X = 48;
const CONTENT_WIDTH = PDF_PAGE_WIDTH - MARGIN_X * 2;
const CONTENT_TOP = 74;
const CONTENT_BOTTOM = PDF_PAGE_HEIGHT - 58;

type Rgb = [number, number, number];
const NAVY: Rgb = [11, 31, 58];
const NAVY_SOFT: Rgb = [28, 58, 92];
const BRAND: Rgb = [31, 90, 224];
const BRAND_DARK: Rgb = [23, 69, 181];
const BRAND_TINT: Rgb = [233, 239, 252];
const SURFACE: Rgb = [244, 247, 251];
const LINE: Rgb = [221, 229, 240];
const INK: Rgb = [22, 34, 51];
const MUTED: Rgb = [82, 98, 122];
const WHITE: Rgb = [255, 255, 255];
const COVER_GRID: Rgb = [24, 48, 80];
const COVER_TEXT: Rgb = [206, 220, 240];
const COVER_SOFT: Rgb = [160, 184, 216];

type FontStyle = "normal" | "bold" | "italic" | "bolditalic";

const REPORT_SECTIONS = [
  "Executive summary",
  "Original project request",
  "Problem statement",
  "Target users",
  "Functional requirements",
  "Non-functional requirements",
  "Technical architecture and proposed technology",
  "Constraints",
  "Expected outcomes",
  "Success metrics",
  "Assumptions",
  "Open questions",
  "Requirement completeness and validation summary",
];

const SOURCE_LABELS: Record<Attribution, string> = {
  input: "From the request",
  answer: "From a clarification answer",
  inferred: "Inferred by the rule-based engine",
  assumed: "Assumed — needs confirmation",
  unspecified: "Not specified",
};

const STATUS_LABELS: Record<FindingStatus, string> = {
  found: "Found",
  partial: "Partially specified",
  missing: "Missing",
};

/* -------------------------------------------------------------------------- */
/* Text helpers                                                                */
/* -------------------------------------------------------------------------- */

/** Standard PDF fonts are Latin-1 only; normalise typography to safe ASCII. */
export function pdfSafeText(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u2018\u2019\u201A\u201B\u2032]/g, "'")
    .replace(/[\u201C\u201D\u201E\u2033]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/[\u2022\u00B7\u25CF\u25AA\u25E6]/g, "-")
    .replace(/\u2192/g, "->")
    .replace(/\u2264/g, "<=")
    .replace(/\u2265/g, ">=")
    .replace(/\u00D7/g, "x")
    .replace(/[\u00A0\u2009\u202F]/g, " ")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, " ")
    .replace(/[^\x20-\x7E\n]/g, "");
}

/** Break tokens wider than the column so no line can overflow or clip. */
function breakLongTokens(doc: jsPDF, text: string, width: number): string {
  return text
    .split(/\s+/)
    .map((word) => {
      if (word.length === 0) return word;
      if (doc.getTextWidth(word) <= width) return word;
      const chunks: string[] = [];
      let current = "";
      for (const char of word) {
        if (current.length > 0 && doc.getTextWidth(current + char) > width) {
          chunks.push(current);
          current = char;
        } else {
          current += char;
        }
      }
      if (current.length > 0) chunks.push(current);
      return chunks.join(" ");
    })
    .join(" ");
}

export function pdfFileName(brief: ProjectBrief): string {
  return `ReqClarify_${reportFileStem(brief.title)}_Report.pdf`;
}

/* -------------------------------------------------------------------------- */
/* Flowing PDF writer                                                          */
/* -------------------------------------------------------------------------- */

interface TextOptions {
  size?: number;
  style?: FontStyle;
  color?: Rgb;
  align?: "left" | "center" | "right";
}

interface ParagraphOptions {
  size?: number;
  style?: FontStyle;
  color?: Rgb;
  x?: number;
  width?: number;
  lineGap?: number;
  after?: number;
  align?: "left" | "center" | "right";
}

class PdfWriter {
  readonly doc: jsPDF;
  readonly textLog: string[] = [];
  readonly violations: string[] = [];
  y = CONTENT_TOP;

  constructor(doc: jsPDF) {
    this.doc = doc;
  }

  setFill(color: Rgb) {
    this.doc.setFillColor(color[0], color[1], color[2]);
  }

  setDraw(color: Rgb) {
    this.doc.setDrawColor(color[0], color[1], color[2]);
  }

  setTextColor(color: Rgb) {
    this.doc.setTextColor(color[0], color[1], color[2]);
  }

  addPage() {
    this.doc.addPage();
    this.y = CONTENT_TOP;
  }

  ensure(height: number): boolean {
    if (this.y + height > CONTENT_BOTTOM + 0.01) {
      this.addPage();
      return true;
    }
    return false;
  }

  text(value: string, x: number, y: number, options: TextOptions = {}) {
    const clean = pdfSafeText(value);
    if (clean.trim().length === 0) return;
    const size = options.size ?? 10;
    const style = options.style ?? "normal";
    this.doc.setFont("helvetica", style);
    this.doc.setFontSize(size);
    this.setTextColor(options.color ?? INK);
    this.doc.text(clean, x, y, options.align ? { align: options.align } : undefined);
    this.textLog.push(clean);

    const width = this.doc.getTextWidth(clean);
    const left = options.align === "right" ? x - width : options.align === "center" ? x - width / 2 : x;
    if (left < -0.5 || left + width > PDF_PAGE_WIDTH + 0.5 || y < 0 || y > PDF_PAGE_HEIGHT + 0.5) {
      this.violations.push(`Text drawn outside page bounds: "${clean.slice(0, 48)}" at x=${left.toFixed(1)}, y=${y.toFixed(1)}`);
    }
  }

  wrap(value: string, width: number, size: number, style: FontStyle = "normal"): string[] {
    this.doc.setFont("helvetica", style);
    this.doc.setFontSize(size);
    const clean = pdfSafeText(value);
    const result: string[] = [];
    for (const paragraph of clean.split("\n")) {
      const trimmed = paragraph.replace(/\s+/g, " ").trim();
      if (trimmed.length === 0) continue;
      const broken = breakLongTokens(this.doc, trimmed, width);
      const lines = this.doc.splitTextToSize(broken, width) as string[];
      result.push(...lines);
    }
    return result;
  }

  paragraph(value: string, options: ParagraphOptions = {}) {
    const size = options.size ?? 9.6;
    const style = options.style ?? "normal";
    const color = options.color ?? INK;
    const x = options.x ?? MARGIN_X;
    const width = options.width ?? CONTENT_WIDTH;
    const lineHeight = size * (options.lineGap ?? 1.42);
    const lines = this.wrap(value, width, size, style);
    for (const line of lines) {
      this.ensure(lineHeight);
      this.text(
        line,
        options.align === "center" ? x + width / 2 : options.align === "right" ? x + width : x,
        this.y + size,
        { size, style, color, align: options.align },
      );
      this.y += lineHeight;
    }
    this.y += options.after ?? 6;
  }

  bullets(items: string[], options: { x?: number; width?: number; size?: number; after?: number } = {}) {
    const x = options.x ?? MARGIN_X;
    const width = options.width ?? CONTENT_WIDTH;
    const size = options.size ?? 9.2;
    const lineHeight = size * 1.4;
    for (const item of items) {
      const lines = this.wrap(item, width - 14, size);
      lines.forEach((line, index) => {
        this.ensure(lineHeight);
        if (index === 0) {
          this.text("-", x + 2, this.y + size, { size, style: "bold", color: BRAND });
        }
        this.text(line, x + 14, this.y + size, { size, color: INK });
        this.y += lineHeight;
      });
      this.y += 2;
    }
    this.y += options.after ?? 4;
  }

  numbered(items: string[], options: { x?: number; width?: number; size?: number; after?: number } = {}) {
    const x = options.x ?? MARGIN_X;
    const width = options.width ?? CONTENT_WIDTH;
    const size = options.size ?? 9.4;
    const lineHeight = size * 1.42;
    items.forEach((item, itemIndex) => {
      const lines = this.wrap(item, width - 24, size);
      lines.forEach((line, lineIndex) => {
        this.ensure(lineHeight);
        if (lineIndex === 0) {
          this.text(`${itemIndex + 1}.`, x + 16, this.y + size, { size, style: "bold", color: BRAND, align: "right" });
        }
        this.text(line, x + 24, this.y + size, { size, color: INK });
        this.y += lineHeight;
      });
      this.y += 3;
    });
    this.y += options.after ?? 4;
  }

  section(number: number, title: string) {
    this.y += 14;
    if (this.y + 74 > CONTENT_BOTTOM) this.addPage();
    this.setFill(BRAND);
    this.doc.rect(MARGIN_X, this.y + 1, 3, 17, "F");
    this.text(String(number).padStart(2, "0"), MARGIN_X + 11, this.y + 13, { size: 9.6, style: "bold", color: BRAND });
    this.text(title, MARGIN_X + 32, this.y + 14, { size: 14, style: "bold", color: NAVY });
    this.y += 23;
    this.setDraw(LINE);
    this.doc.setLineWidth(0.7);
    this.doc.line(MARGIN_X, this.y, MARGIN_X + CONTENT_WIDTH, this.y);
    this.y += 13;
  }

  subheading(title: string) {
    if (this.y + 42 > CONTENT_BOTTOM) this.addPage();
    this.y += 4;
    this.text(title, MARGIN_X, this.y + 10, { size: 10.6, style: "bold", color: NAVY });
    this.y += 20;
  }

  sourceLine(source: Attribution) {
    this.paragraph(`Source: ${SOURCE_LABELS[source]}`, {
      size: 7.9,
      color: source === "unspecified" ? MUTED : BRAND_DARK,
      after: 8,
      lineGap: 1.3,
    });
  }

  quoteBox(value: string) {
    const size = 9.8;
    const lineHeight = size * 1.45;
    const lines = this.wrap(value, CONTENT_WIDTH - 34, size, "italic");
    let index = 0;
    while (index < lines.length) {
      const available = CONTENT_BOTTOM - this.y - 18;
      const maxLines = Math.floor(available / lineHeight);
      if (maxLines < 1) {
        this.addPage();
        continue;
      }
      const chunk = lines.slice(index, index + maxLines);
      const boxHeight = chunk.length * lineHeight + 18;
      this.setFill(SURFACE);
      this.doc.rect(MARGIN_X, this.y, CONTENT_WIDTH, boxHeight, "F");
      this.setFill(BRAND);
      this.doc.rect(MARGIN_X, this.y, 3, boxHeight, "F");
      chunk.forEach((line, lineIndex) => {
        this.text(line, MARGIN_X + 18, this.y + 13 + size + lineIndex * lineHeight, {
          size,
          style: "italic",
          color: INK,
        });
      });
      this.y += boxHeight + 10;
      index += chunk.length;
      if (index < lines.length) this.addPage();
    }
  }

  table(columns: { header: string; width: number }[], rows: string[][], options: { fontSize?: number; emptyNote?: string } = {}) {
    if (rows.length === 0) {
      this.paragraph(options.emptyNote ?? "No records.", { size: 9.4, color: MUTED, after: 8 });
      return;
    }
    const fontSize = options.fontSize ?? 8.6;
    const lineHeight = fontSize * 1.34;
    const padX = 6;
    const padY = 5;
    const headerHeight = 21;

    const drawHeader = () => {
      if (this.y + headerHeight > CONTENT_BOTTOM) this.addPage();
      const top = this.y;
      this.setFill(NAVY);
      this.doc.rect(MARGIN_X, top, CONTENT_WIDTH, headerHeight, "F");
      let x = MARGIN_X;
      columns.forEach((column) => {
        this.text(column.header.toUpperCase(), x + padX, top + 13.5, {
          size: 7.2,
          style: "bold",
          color: WHITE,
        });
        x += column.width;
      });
      this.y = top + headerHeight;
    };

    drawHeader();

    rows.forEach((row, rowIndex) => {
      const cells = row;
      const cellLines = columns.map((column, columnIndex) =>
        this.wrap(cells[columnIndex] ?? "", column.width - padX * 2, fontSize),
      );
      let remaining = Math.max(1, ...cellLines.map((lines) => lines.length));
      let offset = 0;

      while (remaining > 0) {
        const available = CONTENT_BOTTOM - this.y;
        const maxLinesOnPage = Math.floor((available - padY * 2) / lineHeight);
        if (maxLinesOnPage < 1) {
          this.addPage();
          drawHeader();
          continue;
        }
        const chunk = Math.min(remaining, maxLinesOnPage);
        const rowHeight = chunk * lineHeight + padY * 2;
        const top = this.y;

        if (rowIndex % 2 === 1) {
          this.setFill([249, 251, 254]);
          this.doc.rect(MARGIN_X, top, CONTENT_WIDTH, rowHeight, "F");
        }

        let x = MARGIN_X;
        columns.forEach((column, columnIndex) => {
          const lines = cellLines[columnIndex];
          for (let lineIndex = 0; lineIndex < chunk; lineIndex += 1) {
            const line = lines[offset + lineIndex];
            if (!line) continue;
            this.text(line, x + padX, top + padY + fontSize + lineIndex * lineHeight, {
              size: fontSize,
              color: INK,
            });
          }
          x += column.width;
        });

        this.setDraw(LINE);
        this.doc.setLineWidth(0.5);
        this.doc.line(MARGIN_X, top + rowHeight, MARGIN_X + CONTENT_WIDTH, top + rowHeight);
        this.y = top + rowHeight;

        offset += chunk;
        remaining -= chunk;
        if (remaining > 0) {
          this.addPage();
          drawHeader();
        }
      }
    });
    this.y += 10;
  }
}

/* -------------------------------------------------------------------------- */
/* Report sections                                                             */
/* -------------------------------------------------------------------------- */

function drawCover(writer: PdfWriter, brief: ProjectBrief) {
  const { doc } = writer;
  writer.setFill(NAVY);
  doc.rect(0, 0, PDF_PAGE_WIDTH, PDF_PAGE_HEIGHT, "F");

  // Subtle blueprint grid so the cover feels considered without decoration noise.
  doc.setLineWidth(0.4);
  doc.setDrawColor(COVER_GRID[0], COVER_GRID[1], COVER_GRID[2]);
  for (let x = 0; x <= PDF_PAGE_WIDTH; x += 44) doc.line(x, 0, x, PDF_PAGE_HEIGHT);
  for (let y = 0; y <= PDF_PAGE_HEIGHT; y += 44) doc.line(0, y, PDF_PAGE_WIDTH, y);

  // Brand block.
  writer.setFill(BRAND);
  doc.roundedRect(MARGIN_X, 50, 32, 32, 7, 7, "F");
  doc.setDrawColor(255, 255, 255);
  doc.setLineWidth(1.6);
  doc.roundedRect(MARGIN_X + 8, 57, 16, 19, 2, 2, "S");
  doc.line(MARGIN_X + 11.5, 64, MARGIN_X + 20, 64);
  doc.line(MARGIN_X + 11.5, 68, MARGIN_X + 20, 68);
  doc.line(MARGIN_X + 11.5, 72, MARGIN_X + 17, 72);

  writer.text("ReqClarify", MARGIN_X + 44, 66, { size: 19, style: "bold", color: WHITE });
  writer.text("Requirements clarification & project briefs", MARGIN_X + 44, 80, {
    size: 8.4,
    color: COVER_SOFT,
  });

  writer.text("PROJECT BRIEF & REQUIREMENTS REPORT", MARGIN_X, 170, {
    size: 8.4,
    style: "bold",
    color: [150, 186, 255],
  });

  // Title (shrink for very long titles, cap at 4 lines).
  let titleSize = 30;
  let titleLines = writer.wrap(brief.title, CONTENT_WIDTH - 20, titleSize, "bold");
  while (titleLines.length > 4 && titleSize > 20) {
    titleSize -= 2;
    titleLines = writer.wrap(brief.title, CONTENT_WIDTH - 20, titleSize, "bold");
  }
  if (titleLines.length > 4) {
    titleLines = titleLines.slice(0, 4);
    titleLines[3] = `${titleLines[3].slice(0, Math.max(0, titleLines[3].length - 3))}...`;
  }
  let coverY = 202;
  titleLines.forEach((line) => {
    writer.text(line, MARGIN_X, coverY, { size: titleSize, style: "bold", color: WHITE });
    coverY += titleSize * 1.16;
  });

  writer.setFill(BRAND);
  doc.rect(MARGIN_X, coverY + 4, 56, 3, "F");
  coverY += 24;

  // Overview paragraph, limited to keep the cover balanced.
  const overviewLines = writer.wrap(brief.overview, CONTENT_WIDTH - 70, 10.4);
  const overviewShown = overviewLines.slice(0, 8);
  if (overviewLines.length > 8) {
    overviewShown[7] = `${overviewShown[7].slice(0, Math.max(0, overviewShown[7].length - 3))}...`;
  }
  overviewShown.forEach((line) => {
    writer.text(line, MARGIN_X, coverY, { size: 10.4, color: COVER_TEXT });
    coverY += 15.2;
  });

  // Details card.
  const cardTop = 568;
  const cardHeight = 200;
  writer.setFill(WHITE);
  doc.roundedRect(MARGIN_X, cardTop, CONTENT_WIDTH, cardHeight, 8, 8, "F");
  writer.text("REPORT DETAILS", MARGIN_X + 20, cardTop + 24, {
    size: 7.6,
    style: "bold",
    color: BRAND,
  });

  const details: { label: string; value: string }[] = [
    { label: "Report date", value: formatDate(brief.generatedAt) },
    { label: "Report version", value: `v${brief.meta.reportVersion}` },
    { label: "Analysis engine", value: brief.engine.label },
    { label: "Engine version", value: `v${brief.engine.version}` },
    { label: "Project domain", value: brief.domain.label },
    { label: "Completeness score", value: `${brief.completeness.score}%` },
    { label: "Functional requirements", value: String(brief.functionalRequirements.length) },
    { label: "Clarification answers", value: `${brief.meta.questionsAnswered} of ${brief.meta.questionsAsked}` },
  ];
  const columnWidth = (CONTENT_WIDTH - 40) / 2;
  details.forEach((item, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const x = MARGIN_X + 20 + col * columnWidth;
    const y = cardTop + 48 + row * 36;
    writer.text(item.label.toUpperCase(), x, y, { size: 6.8, style: "bold", color: MUTED });
    writer.text(item.value, x, y + 13, { size: 10.2, style: "bold", color: NAVY });
  });

  writer.setDraw(LINE);
  doc.setLineWidth(0.6);
  doc.line(MARGIN_X + 20, cardTop + 178, MARGIN_X + CONTENT_WIDTH - 20, cardTop + 178);
  writer.text(
    "Prepared from the original request and clarification answers. Rule-based analysis - no AI model was used.",
    MARGIN_X + 20,
    cardTop + 191,
    { size: 7.2, color: MUTED },
  );
}

function drawContents(writer: PdfWriter) {
  const top = writer.y;
  const height = 126;
  writer.setFill(SURFACE);
  writer.doc.roundedRect(MARGIN_X, top, CONTENT_WIDTH, height, 6, 6, "F");
  writer.text("Report contents", MARGIN_X + 16, top + 21, { size: 9.6, style: "bold", color: NAVY });
  const columnWidth = (CONTENT_WIDTH - 32) / 2;
  REPORT_SECTIONS.forEach((label, index) => {
    const col = index < 7 ? 0 : 1;
    const row = index % 7;
    const x = MARGIN_X + 16 + col * columnWidth;
    const y = top + 40 + row * 12.6;
    writer.text(`${index + 1}. ${label}`, x, y, { size: 8.2, color: INK });
  });
  writer.y = top + height + 6;
}

function drawStatBoxes(writer: PdfWriter, stats: { label: string; value: string }[]) {
  const gap = 10;
  const boxWidth = (CONTENT_WIDTH - gap * (stats.length - 1)) / stats.length;
  const height = 54;
  writer.ensure(height + 8);
  const top = writer.y;
  stats.forEach((stat, index) => {
    const x = MARGIN_X + index * (boxWidth + gap);
    writer.setFill(SURFACE);
    writer.doc.roundedRect(x, top, boxWidth, height, 5, 5, "F");
    writer.text(stat.label.toUpperCase(), x + 10, top + 17, { size: 6.8, style: "bold", color: MUTED });
    writer.text(stat.value, x + 10, top + 40, { size: 19, style: "bold", color: NAVY });
  });
  writer.y += height + 12;
}

function requirementBlock(
  writer: PdfWriter,
  item: { id: string; title: string; detail: string; trace: string; meta: string },
) {
  const titleWidth = CONTENT_WIDTH - 56;
  const titleLines = writer.wrap(item.title, titleWidth, 10.4, "bold");
  writer.ensure(titleLines.length * 14 + 44);

  const top = writer.y;
  writer.text(item.id, MARGIN_X, top + 10, { size: 8.4, style: "bold", color: BRAND });
  titleLines.forEach((line, index) => {
    writer.text(line, MARGIN_X + 54, top + 10 + index * 13.6, { size: 10.4, style: "bold", color: NAVY });
  });
  writer.y = top + Math.max(1, titleLines.length) * 13.6 + 2;

  writer.paragraph(item.detail, {
    x: MARGIN_X + 54,
    width: titleWidth,
    size: 9.2,
    color: INK,
    after: 2,
    lineGap: 1.4,
  });
  writer.paragraph(`Trace: ${item.trace}`, {
    x: MARGIN_X + 54,
    width: titleWidth,
    size: 7.7,
    color: MUTED,
    after: 2,
    lineGap: 1.34,
  });
  writer.paragraph(item.meta, {
    x: MARGIN_X + 54,
    width: titleWidth,
    size: 7.7,
    color: BRAND_DARK,
    after: 10,
    lineGap: 1.34,
  });
  writer.setDraw(LINE);
  writer.doc.setLineWidth(0.4);
  writer.doc.line(MARGIN_X, writer.y - 5, MARGIN_X + CONTENT_WIDTH, writer.y - 5);
  writer.y += 4;
}

function drawContentSections(writer: PdfWriter, brief: ProjectBrief) {
  /* --------------------------- 1. Executive summary -------------------------- */
  writer.section(1, "Executive summary");
  writer.paragraph(
    `This report sets out the validated requirements for ${brief.title}, classified as ${withArticle(brief.domain.label.toLowerCase())} project. It was generated by ReqClarify's ${brief.engine.label} (version ${brief.engine.version}) from the original request and ${brief.meta.questionsAnswered} of ${brief.meta.questionsAsked} clarification answers.`,
    { size: 9.8, after: 8 },
  );
  writer.paragraph(brief.overview, { size: 9.8, after: 10 });
  drawStatBoxes(writer, [
    { label: "Functional requirements", value: String(brief.functionalRequirements.length) },
    { label: "Non-functional requirements", value: String(brief.nonFunctionalRequirements.length) },
    { label: "Completeness score", value: `${brief.completeness.score}%` },
  ]);
  writer.paragraph(
    `Every functional requirement carries a unique ID and a trace line back to the original request or a clarification answer. ${brief.completeness.summary}`,
    { size: 9.4, color: MUTED, after: 6 },
  );

  /* ------------------------- 2. Original project request --------------------- */
  writer.section(2, "Original project request");
  writer.quoteBox(brief.originalRequest);

  /* ----------------------------- 3. Problem statement ------------------------ */
  writer.section(3, "Problem statement");
  writer.paragraph(brief.problem.statement, { size: 9.8, after: 4 });
  writer.sourceLine(brief.problem.source);

  /* -------------------------------- 4. Target users -------------------------- */
  writer.section(4, "Target users");
  if (brief.targetUsers.length === 0) {
    writer.paragraph("No target users were identified.", { size: 9.4, color: MUTED });
  }
  brief.targetUsers.forEach((user) => {
    const nameLines = writer.wrap(user.name, CONTENT_WIDTH, 11, "bold");
    writer.ensure(nameLines.length * 15 + 26);
    nameLines.forEach((line, index) => {
      writer.text(line, MARGIN_X, writer.y + 11 + index * 14.5, { size: 11, style: "bold", color: NAVY });
    });
    writer.y += nameLines.length * 14.5 + 2;
    writer.paragraph(user.description, { size: 9.2, color: INK, after: 3 });
    if (user.needs.length > 0) writer.bullets(user.needs, { size: 9, after: 2 });
    writer.paragraph(`Source: ${SOURCE_LABELS[user.source]}`, {
      size: 7.7,
      color: BRAND_DARK,
      after: 12,
      lineGap: 1.3,
    });
  });

  /* ------------------------ 5. Functional requirements ----------------------- */
  writer.section(5, "Functional requirements");
  brief.functionalRequirements.forEach((requirement) => {
    requirementBlock(writer, {
      id: requirement.id,
      title: requirement.title,
      detail: requirement.detail,
      trace: requirement.trace,
      meta: `Priority: ${requirement.priority}  |  Source: ${SOURCE_LABELS[requirement.source]}`,
    });
  });

  /* ---------------------- 6. Non-functional requirements --------------------- */
  writer.section(6, "Non-functional requirements");
  brief.nonFunctionalRequirements.forEach((requirement) => {
    requirementBlock(writer, {
      id: requirement.id,
      title: requirement.title,
      detail: requirement.detail,
      trace: requirement.trace,
      meta: `Source: ${SOURCE_LABELS[requirement.source]}`,
    });
  });

  /* ------------- 7. Technical architecture & proposed technology ------------- */
  writer.section(7, "Technical architecture and proposed technology");
  writer.paragraph(brief.technology.summary, { size: 9.8, after: 8 });
  writer.table(
    [
      { header: "Area", width: 112 },
      { header: "Proposed technology", width: 303 },
      { header: "Source", width: 84 },
    ],
    brief.technology.items.map((item) => [item.label, item.value, SOURCE_LABELS[item.source]]),
  );
  writer.subheading("Integrations and dependencies");
  writer.table(
    [
      { header: "Dependency", width: 128 },
      { header: "What it involves", width: 287 },
      { header: "Source", width: 84 },
    ],
    brief.integrations.map((integration) => [
      integration.name,
      integration.detail,
      SOURCE_LABELS[integration.source],
    ]),
    { emptyNote: "No integrations or external dependencies were identified." },
  );

  /* -------------------------------- 8. Constraints --------------------------- */
  writer.section(8, "Constraints");
  writer.table(
    [
      { header: "Constraint", width: 112 },
      { header: "Detail", width: 303 },
      { header: "Source", width: 84 },
    ],
    brief.constraints.map((constraint) => [
      constraint.label,
      constraint.value,
      SOURCE_LABELS[constraint.source],
    ]),
  );

  /* ----------------------------- 9. Expected outcomes ------------------------ */
  writer.section(9, "Expected outcomes");
  writer.paragraph(brief.expectedOutcomes.summary, { size: 9.8, after: 4 });
  writer.sourceLine(brief.expectedOutcomes.source);

  /* ------------------------------ 10. Success metrics ------------------------ */
  writer.section(10, "Success metrics");
  writer.table(
    [
      { header: "ID", width: 44 },
      { header: "Metric and how it is measured", width: 371 },
      { header: "Source", width: 84 },
    ],
    brief.successMetrics.map((metric) => [
      metric.id,
      `${metric.metric}\n${metric.detail}`,
      SOURCE_LABELS[metric.source],
    ]),
    { emptyNote: "No success metrics were defined." },
  );

  /* -------------------------------- 11. Assumptions -------------------------- */
  writer.section(11, "Assumptions");
  if (brief.assumptions.length === 0) {
    writer.paragraph("No assumptions recorded.", { size: 9.4, color: MUTED });
  } else {
    brief.assumptions.forEach((assumption) => {
      const tag = `${dimensionLabel(assumption.dimension)} - ${assumption.kind === "inferred" ? "Inferred" : "Assumption"}`;
      const lines = writer.wrap(assumption.statement, CONTENT_WIDTH - 12, 9, "normal");
      writer.ensure(16 + 12);
      writer.text(tag, MARGIN_X, writer.y + 8.5, { size: 7.4, style: "bold", color: BRAND_DARK });
      writer.y += 12;
      lines.forEach((line) => {
        writer.ensure(12.6);
        writer.text(line, MARGIN_X + 12, writer.y + 8.6, { size: 9, color: INK });
        writer.y += 12.6;
      });
      writer.y += 6;
    });
  }
  writer.y += 2;

  /* ------------------------------- 12. Open questions ------------------------ */
  writer.section(12, "Open questions");
  if (brief.openQuestions.length === 0) {
    writer.paragraph("No open questions recorded.", { size: 9.4, color: MUTED });
  } else {
    writer.numbered(brief.openQuestions, { size: 9.2, after: 4 });
  }

  /* ------------ 13. Requirement completeness and validation summary ---------- */
  writer.section(13, "Requirement completeness and validation summary");
  drawStatBoxes(writer, [
    { label: "Completeness score", value: `${brief.completeness.score}%` },
    { label: "Dimensions found", value: String(brief.completeness.rows.filter((row) => row.status === "found").length) },
    {
      label: "Needing confirmation",
      value: String(brief.completeness.rows.filter((row) => row.status !== "found").length),
    },
  ]);

  // Completeness bar.
  writer.ensure(22);
  const barTop = writer.y;
  const barWidth = CONTENT_WIDTH;
  const barHeight = 8;
  writer.setFill(LINE);
  writer.doc.roundedRect(MARGIN_X, barTop, barWidth, barHeight, 4, 4, "F");
  writer.setFill(BRAND);
  if (brief.completeness.score > 0) {
    writer.doc.roundedRect(MARGIN_X, barTop, (barWidth * brief.completeness.score) / 100, barHeight, 4, 4, "F");
  }
  writer.y += barHeight + 10;

  writer.paragraph(brief.completeness.summary, { size: 9.6, after: 8 });
  writer.table(
    [
      { header: "Dimension", width: 118 },
      { header: "Status", width: 86 },
      { header: "Source", width: 86 },
      { header: "Note", width: 209 },
    ],
    brief.completeness.rows.map((row) => [
      row.label,
      STATUS_LABELS[row.status],
      SOURCE_LABELS[row.source],
      row.note,
    ]),
    { fontSize: 8.1 },
  );

  writer.paragraph(
    `Validation: all ${brief.functionalRequirements.length} functional requirements and ${brief.nonFunctionalRequirements.length} non-functional requirements were checked against the original request and clarification answers. Items marked inferred or assumed, and any open questions, require confirmation before scope is committed. No AI model was used; the rule-based engine is transparent and deterministic.`,
    { size: 9, color: MUTED, after: 8 },
  );

  writer.paragraph(
    `Generated by ReqClarify - report version ${brief.meta.reportVersion} - ${brief.engine.label} (engine version ${brief.engine.version}) - ${formatDate(brief.generatedAt)}.`,
    { size: 8.2, color: MUTED, after: 0 },
  );
}

function drawHeadersAndFooters(doc: jsPDF, brief: ProjectBrief, totalPages: number, textLog: string[]) {
  const titleText = `${brief.title}`;
  const title = titleText.length > 64 ? `${titleText.slice(0, 61)}...` : titleText;
  for (let page = 2; page <= totalPages; page += 1) {
    doc.setPage(page);
    // Header.
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.6);
    doc.setTextColor(NAVY[0], NAVY[1], NAVY[2]);
    doc.text("ReqClarify", MARGIN_X, 34);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
    doc.text(title, PDF_PAGE_WIDTH - MARGIN_X, 34, { align: "right" });
    doc.setDrawColor(LINE[0], LINE[1], LINE[2]);
    doc.setLineWidth(0.6);
    doc.line(MARGIN_X, 43, PDF_PAGE_WIDTH - MARGIN_X, 43);

    // Footer.
    doc.setDrawColor(LINE[0], LINE[1], LINE[2]);
    doc.line(MARGIN_X, PDF_PAGE_HEIGHT - 42, PDF_PAGE_WIDTH - MARGIN_X, PDF_PAGE_HEIGHT - 42);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.6);
    doc.setTextColor(BRAND_DARK[0], BRAND_DARK[1], BRAND_DARK[2]);
    doc.text("ReqClarify", MARGIN_X, PDF_PAGE_HEIGHT - 29);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
    const footerNote = `${brief.domain.label} project brief - confidential`;
    const pageLabel = `Page ${page} of ${totalPages}`;
    const dateLabel = formatDate(brief.generatedAt);
    doc.text(footerNote, MARGIN_X + 46, PDF_PAGE_HEIGHT - 29);
    doc.text(pageLabel, PDF_PAGE_WIDTH - MARGIN_X, PDF_PAGE_HEIGHT - 29, {
      align: "right",
    });
    doc.text(dateLabel, PDF_PAGE_WIDTH / 2, PDF_PAGE_HEIGHT - 29, { align: "center" });

    textLog.push("ReqClarify", title, footerNote, pageLabel, dateLabel);
  }
}

/* -------------------------------------------------------------------------- */
/* Public API                                                                   */
/* -------------------------------------------------------------------------- */

export interface PdfReportResult {
  doc: jsPDF;
  fileName: string;
  pageCount: number;
  textLog: string[];
  violations: string[];
}

/**
 * Builds the multi-page A4 PDF report straight from the validated brief object,
 * so the PDF always contains exactly the same data shown on the Brief page.
 */
export function buildPdfReport(brief: ProjectBrief): PdfReportResult {
  const doc = new jsPDF({ unit: "pt", format: "a4", orientation: "portrait", compress: false });
  doc.setProperties({
    title: `${brief.title} — ReqClarify Project Brief`,
    subject: "Project brief and requirements report",
    author: "ReqClarify",
    creator: `ReqClarify ${brief.engine.label} (engine ${brief.engine.version}, report v${brief.meta.reportVersion})`,
  });

  const writer = new PdfWriter(doc);
  drawCover(writer, brief);
  writer.addPage();
  drawContents(writer);
  drawContentSections(writer, brief);

  const totalPages = doc.getNumberOfPages();
  drawHeadersAndFooters(doc, brief, totalPages, writer.textLog);

  return {
    doc,
    fileName: pdfFileName(brief),
    pageCount: totalPages,
    textLog: writer.textLog,
    violations: writer.violations,
  };
}
