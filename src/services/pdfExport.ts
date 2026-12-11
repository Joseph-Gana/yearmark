import { jsPDF } from 'jspdf';
import { RecapSectionContent, YearmarkRecap } from '../types/yearmark';

const COLORS = {
  forest: [22, 75, 54] as const,
  ivory: [244, 241, 232] as const,
  sage: [168, 195, 160] as const,
  sageSoft: [232, 239, 229] as const,
  gold: [198, 155, 98] as const,
  evergreen: [38, 56, 45] as const,
  muted: [92, 108, 98] as const,
  white: [255, 255, 255] as const,
  hairline: [219, 214, 201] as const,
};

function sanitizeFilename(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
}

function drawPageBackground(doc: jsPDF, pageWidth: number, pageHeight: number) {
  doc.setFillColor(...COLORS.ivory);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');
}

function drawBrandMark(doc: jsPDF, cx: number, cy: number, radius: number, darkBg: boolean) {
  const outerColor: readonly [number, number, number] = darkBg ? COLORS.ivory : COLORS.forest;
  doc.setDrawColor(outerColor[0], outerColor[1], outerColor[2]);
  doc.setLineWidth(0.5);
  doc.circle(cx, cy, radius, 'S');

  doc.setDrawColor(...COLORS.sage);
  doc.setLineWidth(0.45);
  doc.circle(cx, cy, radius * 0.62, 'S');

  doc.setFillColor(...COLORS.gold);
  doc.circle(cx, cy, radius * 0.22, 'F');
}

export function downloadYearmarkPdf(recap: YearmarkRecap): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 20;
  const contentWidth = pageWidth - marginX * 2;
  const footerSafeY = pageHeight - 20;

  drawPageBackground(doc, pageWidth, pageHeight);

  const coverHeight = 76;
  doc.setFillColor(...COLORS.forest);
  doc.rect(0, 0, pageWidth, coverHeight, 'F');

  doc.setFillColor(...COLORS.gold);
  doc.rect(0, coverHeight, pageWidth, 1.2, 'F');

  drawBrandMark(doc, marginX + 4, 18, 3.8, true);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...COLORS.ivory);
  doc.text('YEARMARK', marginX + 11, 19.3);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.sage);
  doc.text('Every year leaves a mark.', pageWidth - marginX, 19.3, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(34);
  doc.setTextColor(...COLORS.ivory);
  doc.text(String(recap.year), marginX, 46);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(...COLORS.sage);
  const subtitle = recap.displayName
    ? `Personal Year-in-Review  ·  Prepared for ${recap.displayName}`
    : 'Personal Year-in-Review  ·  Personal Edition';
  doc.text(subtitle, marginX, 56);

  const formattedDate = new Date(recap.generatedAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  doc.setFontSize(8.5);
  doc.setTextColor(210, 224, 214);
  doc.text(`Edition archived ${formattedDate}`, marginX, 65);

  let cursorY = coverHeight + 16;

  const ensureSpace = (neededHeight: number) => {
    if (cursorY + neededHeight > footerSafeY) {
      doc.addPage();
      drawPageBackground(doc, pageWidth, pageHeight);
      doc.setDrawColor(...COLORS.hairline);
      doc.setLineWidth(0.3);
      doc.line(marginX, 15, pageWidth - marginX, 15);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(...COLORS.forest);
      doc.text('YEARMARK', marginX, 12.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...COLORS.muted);
      doc.text(`${recap.year} Edition`, pageWidth - marginX, 12.5, { align: 'right' });
      cursorY = 25;
    }
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.gold);
  doc.text('YOUR YEAR IN ONE SENTENCE', marginX, cursorY);
  cursorY += 4;

  doc.setDrawColor(...COLORS.gold);
  doc.setLineWidth(0.4);
  doc.line(marginX, cursorY, marginX + 28, cursorY);
  cursorY += 8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(...COLORS.forest);
  const summaryLines = doc.splitTextToSize(`"${recap.oneSentenceSummary}"`, contentWidth);
  doc.text(summaryLines, marginX, cursorY, { lineHeightFactor: 1.45 });
  cursorY += summaryLines.length * 7.2 + 6;

  doc.setDrawColor(...COLORS.hairline);
  doc.setLineWidth(0.3);
  doc.line(marginX, cursorY, pageWidth - marginX, cursorY);
  cursorY += 12;

  const chapters: RecapSectionContent[] = [
    recap.proudestMoments,
    recap.momentsWorthRemembering,
    recap.challengesOvercame,
    recap.lessonsLearned,
    recap.gratitude,
  ].filter((section): section is RecapSectionContent => Boolean(section));

  chapters.forEach((chapter, index) => {
    const chapterNum = String(index + 1).padStart(2, '0');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    const measuredParagraphs = chapter.paragraphs.map((p) =>
      doc.splitTextToSize(p, contentWidth - 14)
    );
    const totalLines = measuredParagraphs.reduce((sum, lines) => sum + lines.length, 0);
    const cardHeight = 22 + totalLines * 5.6 + (chapter.paragraphs.length - 1) * 3.5 + 8;

    ensureSpace(Math.min(cardHeight, 90));

    const cardStartY = cursorY;
    const isTinted = index % 2 === 1;

    const fitsOnPage = cardStartY + cardHeight <= footerSafeY;
    if (fitsOnPage) {
      const fillRgb: readonly [number, number, number] = isTinted ? COLORS.sageSoft : COLORS.white;
      doc.setFillColor(fillRgb[0], fillRgb[1], fillRgb[2]);
      doc.setDrawColor(...COLORS.hairline);
      doc.setLineWidth(0.25);
      doc.roundedRect(marginX, cardStartY, contentWidth, cardHeight, 2.5, 2.5, 'FD');
    }

    const innerX = marginX + 7;
    cursorY += 9;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.gold);
    doc.text(`CHAPTER ${chapterNum}`, innerX, cursorY);
    cursorY += 6;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13.5);
    doc.setTextColor(...COLORS.forest);
    doc.text(chapter.title, innerX, cursorY);
    cursorY += 5.5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...COLORS.muted);
    doc.text(chapter.lead, innerX, cursorY);
    cursorY += 7;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(...COLORS.evergreen);

    measuredParagraphs.forEach((lines, pIdx) => {
      lines.forEach((line: string) => {
        ensureSpace(7);
        doc.text(line, innerX, cursorY);
        cursorY += 5.6;
      });
      if (pIdx < measuredParagraphs.length - 1) {
        cursorY += 3.5;
      }
    });

    cursorY = fitsOnPage ? cardStartY + cardHeight + 8 : cursorY + 10;
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  const noteLinesList = recap.noteToFutureSelf.paragraphs.map((p) =>
    doc.splitTextToSize(p, contentWidth - 18)
  );
  const noteTotalLines = noteLinesList.reduce((sum, l) => sum + l.length, 0);
  const noteHeight = 36 + noteTotalLines * 5.8 + (noteLinesList.length - 1) * 4 + 12;

  ensureSpace(noteHeight);

  const noteTopY = cursorY;
  doc.setFillColor(...COLORS.evergreen);
  doc.roundedRect(marginX, noteTopY, contentWidth, noteHeight, 3, 3, 'F');

  doc.setFillColor(...COLORS.gold);
  doc.rect(marginX + 9, noteTopY + 9, 18, 0.8, 'F');

  let noteY = noteTopY + 16;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.gold);
  doc.text('A NOTE TO YOUR FUTURE SELF', marginX + 9, noteY);
  noteY += 8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(...COLORS.ivory);
  doc.text(recap.noteToFutureSelf.salutation, marginX + 9, noteY);
  noteY += 7.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(235, 232, 222);

  noteLinesList.forEach((lines, idx) => {
    lines.forEach((line: string) => {
      doc.text(line, marginX + 9, noteY);
      noteY += 5.8;
    });
    if (idx < noteLinesList.length - 1) {
      noteY += 4;
    }
  });

  noteY += 4;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.sage);
  doc.text(`— ${recap.noteToFutureSelf.closing}`, marginX + 9, noteY);

  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(...COLORS.hairline);
    doc.setLineWidth(0.25);
    doc.line(marginX, pageHeight - 14, pageWidth - marginX, pageHeight - 14);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.muted);
    doc.text('Yearmark  ·  Every year leaves a mark.', marginX, pageHeight - 9);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - marginX, pageHeight - 9, {
      align: 'right',
    });
  }

  const nameSlug = recap.displayName ? `-${sanitizeFilename(recap.displayName)}` : '';
  const filename = `Yearmark-${recap.year}${nameSlug}.pdf`;
  doc.save(filename);
}
