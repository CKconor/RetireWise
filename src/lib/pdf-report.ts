import jsPDF from 'jspdf';
import { Account, UserProfile, LumpSumWithdrawal, ACCOUNT_TYPE_LABELS } from '@/types';
import {
  calculateTotalBalance,
  calculateTotalContributions,
  calculateProjectedTotalReal,
  formatCurrency,
  generateProjection,
  calculateTotalRetirementIncome,
} from './calculations';

/*
 * The report follows the app's look: a white page, ink type, grey for everything secondary,
 * hairline tables with no fills, and orange only for the mark and the progress bar.
 */
const COLORS = {
  ink: '#171717',
  body: '#66666b',
  meta: '#6e6e73',
  hairline: '#e6e6ea',
  track: '#ededf0',
  accent: '#ff8a1f',
  accentText: '#b4470a',
  accentFg: '#2a1500',
} as const;

type Color = keyof typeof COLORS;

const PAGE_MARGIN = 20;
const ROW_HEIGHT = 8;

function rgb(hex: string): [number, number, number] {
  const value = parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

interface TextStyle {
  size: number;
  color?: Color;
  bold?: boolean;
  align?: 'left' | 'right';
}

interface Column {
  label: string;
  /** Left edge for left-aligned columns, right edge for right-aligned ones, from the margin */
  x: number;
  align?: 'left' | 'right';
}

/** Builds the report as a jsPDF document */
export function buildPdfReport(
  accounts: Account[],
  profile: UserProfile,
  withdrawals: LumpSumWithdrawal[] = []
): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const left = PAGE_MARGIN;
  const right = pageWidth - PAGE_MARGIN;
  const contentWidth = right - left;
  let y = PAGE_MARGIN;

  // ---------- Drawing helpers ----------
  const text = (value: string | string[], x: number, atY: number, style: TextStyle) => {
    doc.setFont('helvetica', style.bold ? 'bold' : 'normal');
    doc.setFontSize(style.size);
    doc.setTextColor(...rgb(COLORS[style.color ?? 'ink']));
    doc.text(value, x, atY, { align: style.align ?? 'left' });
  };

  const hairline = (atY: number) => {
    doc.setDrawColor(...rgb(COLORS.hairline));
    doc.setLineWidth(0.2);
    doc.line(left, atY, right, atY);
  };

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - PAGE_MARGIN - 10) {
      doc.addPage();
      y = PAGE_MARGIN;
    }
  };

  /** Two-tone title: the statement in ink, the rest in grey. Keeps the next `keepWith` mm on the same page */
  const sectionTitle = (statement: string, rest?: string, keepWith = 22) => {
    ensureSpace(8 + keepWith);
    text(statement, left, y, { size: 14, bold: true });
    if (rest) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      text(` ${rest}`, left + doc.getTextWidth(statement), y, { size: 14, bold: true, color: 'body' });
    }
    y += 8;
  };

  const columnX = (column: Column) => left + column.x;

  const tableHeader = (columns: Column[]) => {
    columns.forEach((column) =>
      text(column.label, columnX(column), y, { size: 8.5, color: 'meta', align: column.align })
    );
    y += 3;
    hairline(y);
  };

  /** A plain table: grey header, hairline rows, numbers right-aligned */
  const table = (columns: Column[], rows: { cells: string[]; strong?: boolean }[]) => {
    tableHeader(columns);
    rows.forEach((row) => {
      if (y + ROW_HEIGHT > pageHeight - PAGE_MARGIN - 10) {
        doc.addPage();
        y = PAGE_MARGIN;
        tableHeader(columns);
      }
      y += ROW_HEIGHT;
      row.cells.forEach((cell, index) => {
        const column = columns[index];
        const isFirst = index === 0;
        text(cell, columnX(column), y - 2.7, {
          size: 9.5,
          bold: row.strong,
          color: row.strong || isFirst ? 'ink' : 'body',
          align: column.align,
        });
      });
      hairline(y);
    });
    y += 14;
  };

  /** A row of figures: a grey label over a strong number */
  const figures = (items: { label: string; value: string }[]) => {
    ensureSpace(20);
    const width = contentWidth / items.length;
    items.forEach((item, index) => {
      const x = left + index * width;
      text(item.label, x, y, { size: 8.5, color: 'meta' });
      text(item.value, x, y + 7, { size: 13, bold: true });
    });
    y += 22;
  };

  // ---------- Figures ----------
  const totalBalance = calculateTotalBalance(accounts);
  const totalContributions = calculateTotalContributions(accounts);
  const projectedTotal = calculateProjectedTotalReal(accounts, profile, withdrawals);
  const projection = generateProjection(accounts, profile, withdrawals);
  const yearsToRetirement = profile.retirementAge - profile.currentAge;
  const progress = Math.min(100, (projectedTotal / profile.targetAmount) * 100);
  const surplus = projectedTotal - profile.targetAmount;
  const retirementIncome = calculateTotalRetirementIncome(projectedTotal, profile);
  const finalPoint = projection[projection.length - 1];

  // ---------- Header: the mark, the name, the date ----------
  doc.setFillColor(...rgb(COLORS.accent));
  doc.roundedRect(left, y - 5, 7, 7, 1.6, 1.6, 'F');
  doc.setDrawColor(...rgb(COLORS.accentFg));
  doc.setLineWidth(0.45);
  doc.setLineCap('round');
  doc.setLineJoin('round');
  doc.lines([[1.6, -1.6], [1.1, 1.1], [2.1, -2.1]], left + 1.4, y + 0.1);
  doc.lines([[1.3, 0], [0, 1.3]], left + 4.9, y - 2.6);

  text('RetireWise', left + 10, y, { size: 11, bold: true });
  const generationDate = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  text(generationDate, right, y, { size: 9, color: 'meta', align: 'right' });
  y += 7;
  hairline(y);
  y += 16;

  // ---------- Hero: the projected figure ----------
  text("Projected at retirement, in today's money", left, y, { size: 10, color: 'body' });
  y += 13;
  text(formatCurrency(projectedTotal), left, y, { size: 34, bold: true });
  y += 8;
  const nominalNote = finalPoint ? `${formatCurrency(finalPoint.total)} before inflation · ` : '';
  text(`${nominalNote}${yearsToRetirement} years to go`, left, y, { size: 9, color: 'meta' });
  y += 9;

  doc.setFillColor(...rgb(COLORS.track));
  doc.roundedRect(left, y, contentWidth, 1.2, 0.6, 0.6, 'F');
  if (progress > 0) {
    doc.setFillColor(...rgb(COLORS.accent));
    doc.roundedRect(left, y, Math.max(1.2, (contentWidth * progress) / 100), 1.2, 0.6, 0.6, 'F');
  }
  y += 6;
  text('Progress to target', left, y, { size: 8.5, color: 'meta' });
  text(`${progress.toFixed(1)}%`, right, y, { size: 8.5, color: 'meta', align: 'right' });
  y += 9;

  text(
    surplus >= 0
      ? `On track, ${formatCurrency(surplus)} above your ${formatCurrency(profile.targetAmount)} target.`
      : `${formatCurrency(Math.abs(surplus))} below your ${formatCurrency(profile.targetAmount)} target.`,
    left,
    y,
    { size: 10.5, color: surplus >= 0 ? 'ink' : 'accentText' }
  );
  y += 14;

  figures([
    { label: 'Portfolio today', value: formatCurrency(totalBalance) },
    { label: 'Saved each month', value: formatCurrency(totalContributions) },
    { label: 'Retirement target', value: formatCurrency(profile.targetAmount) },
    { label: 'Retirement age', value: `${profile.retirementAge}` },
  ]);

  // ---------- Accounts ----------
  const tableHeight = (rowCount: number) => 3 + rowCount * ROW_HEIGHT;
  sectionTitle('Accounts.', 'What you hold today.', tableHeight(Math.max(1, accounts.length)));
  if (accounts.length === 0) {
    text('No accounts added yet.', left, y, { size: 9.5, color: 'body' });
    y += 14;
  } else {
    table(
      [
        { label: 'Account', x: 0 },
        { label: 'Type', x: 62 },
        { label: 'Balance', x: 125, align: 'right' },
        { label: 'Monthly', x: 150, align: 'right' },
        { label: 'Return', x: contentWidth, align: 'right' },
      ],
      accounts.map((account) => ({
        cells: [
          account.name.length > 30 ? `${account.name.slice(0, 29)}…` : account.name,
          ACCOUNT_TYPE_LABELS[account.type],
          formatCurrency(account.currentBalance),
          formatCurrency(account.monthlyContribution),
          `${account.annualReturnRate}%`,
        ],
      }))
    );
  }

  // ---------- Retirement income ----------
  if (profile.includeStatePension && profile.statePensionAmount > 0) {
    sectionTitle('Income.', `A year, from age ${profile.statePensionAge}.`, tableHeight(3));
    table(
      [
        { label: 'Source', x: 0 },
        { label: 'Per year', x: contentWidth, align: 'right' },
      ],
      [
        { cells: ['From your portfolio (4% withdrawal)', formatCurrency(retirementIncome.portfolioIncome)] },
        { cells: ['From the state pension', formatCurrency(retirementIncome.statePensionIncome)] },
        { cells: ['Total', formatCurrency(retirementIncome.totalIncome)], strong: true },
      ]
    );
  }

  // ---------- Projection ----------
  // Every fifth year, plus the first and the retirement year
  const shownPoints = projection
    .map((point, index) => ({ point, isLast: index === projection.length - 1, index }))
    .filter(({ index, isLast }) => index === 0 || isLast || index % 5 === 0);
  const usableHeight = pageHeight - PAGE_MARGIN * 2 - 10;
  sectionTitle('Projection.', "In today's money.", Math.min(tableHeight(Math.max(1, shownPoints.length)), usableHeight - 8));
  if (projection.length === 0) {
    text('Add accounts to see projections.', left, y, { size: 9.5, color: 'body' });
    y += 14;
  } else {
    const rows = shownPoints.map(({ point, isLast }) => ({
        cells: [
          `${point.age}`,
          `${point.year}`,
          formatCurrency(point.underperformanceReal),
          formatCurrency(point.totalReal),
          formatCurrency(point.overperformanceReal),
        ],
        strong: isLast,
      }));
    table(
      [
        { label: 'Age', x: 0 },
        { label: 'Year', x: 18 },
        { label: 'Returns 2% lower', x: 90, align: 'right' },
        { label: 'Expected', x: 130, align: 'right' },
        { label: 'Returns 2% higher', x: contentWidth, align: 'right' },
      ],
      rows
    );
  }

  // ---------- Disclaimer ----------
  const disclaimer =
    'This report is for information only and is not financial advice. Projections are estimates based on the figures you entered and assumed returns; actual results may differ significantly. Past performance is not a guide to future results. Consider speaking to a qualified financial adviser before making investment decisions.';
  doc.setFontSize(8);
  const disclaimerLines = doc.splitTextToSize(disclaimer, contentWidth);
  ensureSpace(10 + disclaimerLines.length * 4);
  hairline(y);
  y += 7;
  text(disclaimerLines, left, y, { size: 8, color: 'meta' });

  // ---------- Footer on every page ----------
  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page);
    const footerY = pageHeight - 10;
    text('RetireWise', left, footerY, { size: 8, color: 'meta' });
    text(`Page ${page} of ${pageCount}`, right, footerY, { size: 8, color: 'meta', align: 'right' });
  }

  return doc;
}

export async function generatePdfReport(
  accounts: Account[],
  profile: UserProfile,
  withdrawals: LumpSumWithdrawal[] = []
): Promise<void> {
  const doc = buildPdfReport(accounts, profile, withdrawals);
  doc.save(`RetireWise-Report-${new Date().toISOString().split('T')[0]}.pdf`);
}
