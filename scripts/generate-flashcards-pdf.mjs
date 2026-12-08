import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { READING_LESSONS } from '../src/data/lessons.ts';
import { PHONEME_CATALOG } from '../src/data/phonics.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_PATH = path.join(ROOT, 'public', 'fledge-flashcards.pdf');

const PAGE_W = 612;
const PAGE_H = 792;
const MARGIN = 36;
const CONTENT_W = PAGE_W - MARGIN * 2; // 540
const HEADER_H = 54;
const FOOTER_H = 24;
const COLS = 3;
const GAP = 12;
const CARD_W = (CONTENT_W - GAP * (COLS - 1)) / COLS; // 172
const CARD_H = 108;
const WIDE_CARD_H = 92;

const PHONEME_MAP = new Map(PHONEME_CATALOG.map((p) => [p.id, p]));

/** Strip emojis and map non-WinAnsi Unicode characters to clean WinAnsi equivalents. */
function toWinAnsi(str) {
  return str
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}\u{200D}]/gu, '')
    .replace(/[āă]/g, 'a')
    .replace(/[ēĕ]/g, 'e')
    .replace(/[īĭ]/g, 'i')
    .replace(/[ōŏ]/g, 'o')
    .replace(/[ūŭ]/g, 'u')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[—–]/g, '-')
    .replace(/•/g, '*')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Escape a string for a PDF literal string `(...)`. */
function pdfStr(str) {
  const clean = toWinAnsi(str);
  let out = '';
  for (let i = 0; i < clean.length; i++) {
    const code = clean.charCodeAt(i);
    if (clean[i] === '\\' || clean[i] === '(' || clean[i] === ')') {
      out += '\\' + clean[i];
    } else if (code >= 32 && code <= 126) {
      out += clean[i];
    } else {
      out += ' ';
    }
  }
  return `(${out})`;
}

/** Rough Helvetica width estimate in points for centering & wrapping. */
function estWidth(text, fontSize, bold = false) {
  const factor = bold ? 0.54 : 0.5;
  return toWinAnsi(text).length * fontSize * factor;
}

function wrapText(text, maxWidth, fontSize, bold = false) {
  const words = toWinAnsi(text).split(' ').filter(Boolean);
  const lines = [];
  let current = '';
  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w;
    if (estWidth(candidate, fontSize, bold) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

class PdfBuilder {
  constructor() {
    this.pages = [];
    this.current = null;
  }

  newPage(lessonTitle, lessonSubtitle, isContinuation = false) {
    if (this.current) this.pages.push(this.current);
    const cmds = [];
    // Header
    const title = isContinuation ? `${lessonTitle} (cont.)` : lessonTitle;
    cmds.push('0.05 0.58 0.53 rg'); // teal accent
    cmds.push(`${MARGIN} ${PAGE_H - MARGIN - 22} 6 22 re f`);
    cmds.push('0.06 0.09 0.16 rg');
    cmds.push(`BT /F2 18 Tf ${MARGIN + 14} ${PAGE_H - MARGIN - 16} Td ${pdfStr(title)} Tj ET`);
    cmds.push('0.39 0.45 0.55 rg');
    cmds.push(`BT /F1 10 Tf ${MARGIN + 14} ${PAGE_H - MARGIN - 31} Td ${pdfStr(lessonSubtitle)} Tj ET`);

    // Right-side cut tip
    const tip = 'Cut along dashed lines';
    const tipW = estWidth(tip, 9);
    cmds.push(`BT /F1 9 Tf ${PAGE_W - MARGIN - tipW} ${PAGE_H - MARGIN - 14} Td ${pdfStr(tip)} Tj ET`);

    // Divider line
    cmds.push('0.88 0.91 0.94 RG 1 w [] 0 d');
    cmds.push(`${MARGIN} ${PAGE_H - MARGIN - 42} m ${PAGE_W - MARGIN} ${PAGE_H - MARGIN - 42} l S`);

    this.current = { cmds };
    return PAGE_H - MARGIN - HEADER_H;
  }

  drawCard(x, yTop, w, h, { badge, mainText, subLines = [], accent = [0.05, 0.58, 0.53], mainSize = 28 }) {
    const cmds = this.current.cmds;
    const yBottom = yTop - h;

    // Soft background
    cmds.push('0.98 0.99 0.99 rg');
    cmds.push(`${x.toFixed(1)} ${yBottom.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re f`);

    // Dashed cut border
    cmds.push('0.65 0.72 0.80 RG 1 w [4 3] 0 d');
    cmds.push(`${x.toFixed(1)} ${yBottom.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re S`);
    cmds.push('[] 0 d');

    // Top accent bar
    cmds.push(`${accent[0]} ${accent[1]} ${accent[2]} rg`);
    cmds.push(`${x.toFixed(1)} ${(yTop - 4).toFixed(1)} ${w.toFixed(1)} 4 re f`);

    // Badge text
    cmds.push('0.39 0.45 0.55 rg');
    const badgeClean = toWinAnsi(badge).toUpperCase();
    const badgeW = estWidth(badgeClean, 7.5, true);
    cmds.push(
      `BT /F2 7.5 Tf ${(x + (w - badgeW) / 2).toFixed(1)} ${(yTop - 18).toFixed(1)} Td ${pdfStr(badgeClean)} Tj ET`
    );

    // Main text (auto-shrink if wide)
    let size = mainSize;
    while (size > 14 && estWidth(mainText, size, true) > w - 18) {
      size -= 2;
    }
    const mainW = estWidth(mainText, size, true);
    const mainY = subLines.length > 0 ? yBottom + h * 0.44 : yBottom + h * 0.38;
    cmds.push('0.06 0.09 0.16 rg');
    cmds.push(
      `BT /F2 ${size} Tf ${(x + (w - mainW) / 2).toFixed(1)} ${mainY.toFixed(1)} Td ${pdfStr(mainText)} Tj ET`
    );

    // Sub lines
    cmds.push('0.35 0.42 0.52 rg');
    subLines.slice(0, 3).forEach((line, idx) => {
      const subSize = 9;
      const lw = estWidth(line, subSize, false);
      const ly = mainY - 18 - idx * 12;
      cmds.push(
        `BT /F1 ${subSize} Tf ${(x + (w - lw) / 2).toFixed(1)} ${ly.toFixed(1)} Td ${pdfStr(line)} Tj ET`
      );
    });
  }

  drawWideCard(x, yTop, w, h, { badge, sentence, accent = [0.85, 0.47, 0.02] }) {
    const cmds = this.current.cmds;
    const yBottom = yTop - h;

    cmds.push('1 0.99 0.96 rg');
    cmds.push(`${x.toFixed(1)} ${yBottom.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re f`);

    cmds.push('0.65 0.72 0.80 RG 1 w [4 3] 0 d');
    cmds.push(`${x.toFixed(1)} ${yBottom.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re S`);
    cmds.push('[] 0 d');

    cmds.push(`${accent[0]} ${accent[1]} ${accent[2]} rg`);
    cmds.push(`${x.toFixed(1)} ${(yTop - 4).toFixed(1)} ${w.toFixed(1)} 4 re f`);

    cmds.push('0.45 0.32 0.10 rg');
    const badgeClean = toWinAnsi(badge).toUpperCase();
    const badgeW = estWidth(badgeClean, 8, true);
    cmds.push(
      `BT /F2 8 Tf ${(x + (w - badgeW) / 2).toFixed(1)} ${(yTop - 18).toFixed(1)} Td ${pdfStr(badgeClean)} Tj ET`
    );

    const lines = wrapText(sentence, w - 36, 15, true);
    cmds.push('0.06 0.09 0.16 rg');
    const startY = yTop - 42 - (lines.length === 1 ? 8 : 0);
    lines.slice(0, 3).forEach((line, idx) => {
      const lw = estWidth(line, 15, true);
      cmds.push(
        `BT /F2 15 Tf ${(x + (w - lw) / 2).toFixed(1)} ${(startY - idx * 20).toFixed(1)} Td ${pdfStr(line)} Tj ET`
      );
    });
  }

  finish() {
    if (this.current) this.pages.push(this.current);
    const total = this.pages.length;

    // Add page footers
    this.pages.forEach((p, idx) => {
      const footer = `Fledge - Learn Together, Read Free  |  Page ${idx + 1} of ${total}`;
      const fw = estWidth(footer, 8.5);
      p.cmds.push('0.45 0.52 0.60 rg');
      p.cmds.push(
        `BT /F1 8.5 Tf ${((PAGE_W - fw) / 2).toFixed(1)} ${MARGIN - 12} Td ${pdfStr(footer)} Tj ET`
      );
    });

    // Build PDF objects:
    // 1: Catalog, 2: Pages, 3: F1 (Helvetica), 4: F2 (Helvetica-Bold), then pairs of (Page, Content)
    const objs = [];
    const pageIds = [];

    objs.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    objs.push(''); // placeholder for Pages (2 0 obj)
    objs.push('3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n');
    objs.push('4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n');

    let nextId = 5;
    for (const p of this.pages) {
      const pageId = nextId++;
      const contentId = nextId++;
      pageIds.push(pageId);
      const stream = p.cmds.join('\n');
      objs.push(
        `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`
      );
      objs.push(
        `${contentId} 0 obj\n<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}\nendstream\nendobj\n`
      );
    }

    objs[1] = `2 0 obj\n<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>\nendobj\n`;

    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    for (const obj of objs) {
      offsets.push(Buffer.byteLength(pdf, 'latin1'));
      pdf += obj;
    }

    const xrefOffset = Buffer.byteLength(pdf, 'latin1');
    pdf += `xref\n0 ${objs.length + 1}\n`;
    pdf += '0000000000 65535 f \n';
    for (let i = 1; i < offsets.length; i++) {
      pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

    return Buffer.from(pdf, 'latin1');
  }
}

function buildFlashcardsPdf() {
  const pdf = new PdfBuilder();

  for (const lesson of READING_LESSONS) {
    let yCursor = pdf.newPage(lesson.title, lesson.subtitle, false);
    const minY = MARGIN + FOOTER_H;

    // Collect grid cards and wide cards in topic order
    const items = [];
    for (const topic of lesson.topics) {
      if (topic.kind === 'sounds' && topic.phonemeIds) {
        for (const pid of topic.phonemeIds) {
          const entry = PHONEME_MAP.get(pid);
          items.push({
            type: 'card',
            badge: 'Sound',
            mainText: entry ? entry.grapheme : pid,
            subLines: entry ? [entry.soundCue] : [`/${pid}/`],
            accent: [0.05, 0.58, 0.53],
            mainSize: 32,
          });
        }
      } else if (topic.kind === 'helpers' && topic.helperWords) {
        const isPunct = topic.label.includes('Punctuation');
        for (const h of topic.helperWords) {
          items.push({
            type: 'card',
            badge: isPunct ? 'Punctuation' : 'Helper Word',
            mainText: h.word,
            subLines: wrapText(h.note, CARD_W - 20, 9, false),
            accent: [0.49, 0.23, 0.93],
            mainSize: 28,
          });
        }
      } else if (topic.kind === 'words' && topic.words) {
        const badge = toWinAnsi(topic.label) || 'Blend Sounds';
        for (const w of topic.words) {
          const breakdown = w.phonemes.map((p) => (p.includes('_') ? p.replace('_', '-') : p)).join(' - ');
          items.push({
            type: 'card',
            badge,
            mainText: w.word,
            subLines: [w.isSilentE ? `${breakdown} (silent e)` : breakdown],
            accent: [0.02, 0.52, 0.78],
            mainSize: 26,
          });
        }
      } else if (topic.kind === 'sentence' && topic.sentence) {
        items.push({
          type: 'wide',
          badge: toWinAnsi(topic.label) || 'Story Time',
          sentence: topic.sentence,
          accent: [0.85, 0.47, 0.02],
        });
      }
    }

    // Render items row-by-row, flushing grid rows before wide cards or page breaks
    let row = [];
    const flushRow = () => {
      if (row.length === 0) return;
      if (yCursor - CARD_H < minY) {
        yCursor = pdf.newPage(lesson.title, lesson.subtitle, true);
      }
      row.forEach((card, idx) => {
        const x = MARGIN + idx * (CARD_W + GAP);
        pdf.drawCard(x, yCursor, CARD_W, CARD_H, card);
      });
      yCursor -= CARD_H + GAP;
      row = [];
    };

    for (const item of items) {
      if (item.type === 'card') {
        row.push(item);
        if (row.length === COLS) flushRow();
      } else {
        flushRow();
        if (yCursor - WIDE_CARD_H < minY) {
          yCursor = pdf.newPage(lesson.title, lesson.subtitle, true);
        }
        pdf.drawWideCard(MARGIN, yCursor, CONTENT_W, WIDE_CARD_H, item);
        yCursor -= WIDE_CARD_H + GAP;
      }
    }
    flushRow();
  }

  const buffer = pdf.finish();
  fs.writeFileSync(OUT_PATH, buffer);
  console.log(`Generated ${OUT_PATH} (${buffer.length} bytes, ${pdf.pages.length} pages)`);
}

buildFlashcardsPdf();
