import fs from 'node:fs';
import type { Response } from 'express';
import PDFDocument from 'pdfkit';
import { env } from '../config/env';
import type { SavedTripRow, TripItemRow } from '../types';
import { classifyTier, round2, tierLabel } from './budget.service';

const FOREST = '#1B4332';
const GOLD = '#D4AF37';
const CLAY = '#C85A32';
const MUTED = '#6B7A72';
const INK = '#3F4F47';

const TIPS = [
  'Small US dollar notes are used everywhere; riel is given as change under one dollar (4,000 riel = $1).',
  'Dress modestly at temples - shoulders and knees covered, shoes off before entering shrines.',
  'Drink bottled or filtered water and skip ice from street stalls if you have a sensitive stomach.',
  'Agree on tuk-tuk fares before you set off, or use a ride-hailing app for fixed prices.',
  'Cambodia uses 220V power with type A, C and G plugs; bring a universal adapter.',
  'Bargain politely at markets - a smile and a light touch go a long way.',
  'Download offline maps before heading to islands or the northeast; coverage can be patchy.',
  'Support ethical elephant projects and avoid any venue that offers elephant riding.',
];

export function streamTripPdf(res: Response, trip: SavedTripRow, items: TripItemRow[]): void {
  const khmerFont =
    env.pdfKhmerFontPath.length > 0 && fs.existsSync(env.pdfKhmerFontPath)
      ? env.pdfKhmerFontPath
      : null;

  const doc = new PDFDocument({
    size: 'A4',
    margin: 48,
    bufferPages: true,
    info: {
      Title: `Srok Khmer Explorer - ${trip.tripName}`,
      Author: 'Srok Khmer Explorer',
    },
  });

  if (khmerFont) doc.registerFont('Khmer', khmerFont);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="srok-khmer-trip-${trip.id}.pdf"`);
  doc.pipe(res);

  const dailyUsd = round2(trip.totalBudgetUsd / trip.days);
  const tier = classifyTier(dailyUsd);

  doc.fillColor(FOREST).font('Helvetica-Bold').fontSize(24).text('Srok Khmer Explorer');
  doc
    .font('Helvetica')
    .fontSize(9.5)
    .fillColor(MUTED)
    .text('Your Guide to Places to Visit, Fun Activities & Local Food Across Cambodia.');
  doc.moveDown(0.6);
  doc.moveTo(48, doc.y).lineTo(547, doc.y).lineWidth(2).strokeColor(GOLD).stroke();
  doc.moveDown(1);

  doc.font('Helvetica-Bold').fontSize(18).fillColor(FOREST).text(trip.tripName);
  doc
    .font('Helvetica')
    .fontSize(9)
    .fillColor(MUTED)
    .text(`Offline travel plan - generated ${new Date().toLocaleDateString('en-GB')}`);
  doc.moveDown(1);

  const boxTop = doc.y;
  const boxHeight = 128;
  doc.roundedRect(48, boxTop, 499, boxHeight, 10).fillAndStroke('#F3F7F4', '#DDE7E1');

  doc.fillColor(CLAY).font('Helvetica-Bold').fontSize(8.5).text('BUDGET SUMMARY', 64, boxTop + 14);
  doc.fillColor(FOREST).font('Helvetica-Bold').fontSize(21).text(`$${dailyUsd.toFixed(2)}`, 64, boxTop + 30);
  doc.font('Helvetica').fontSize(9).fillColor(MUTED).text('per day', 64, boxTop + 58);
  doc
    .font('Helvetica')
    .fontSize(8.5)
    .fillColor(MUTED)
    .text(`approx ${Math.round(dailyUsd * 4000).toLocaleString('en-US')} KHR`, 64, boxTop + 72);

  doc
    .font('Helvetica')
    .fontSize(9)
    .fillColor(INK)
    .text(
      `Total budget: $${trip.totalBudgetUsd.toFixed(2)}     |     Days: ${trip.days}     |     Hotel included: ${trip.includeHotel ? 'Yes' : 'No'}`,
      300,
      boxTop + 26,
      { width: 230 },
    );
  doc
    .font('Helvetica')
    .fontSize(9)
    .fillColor(INK)
    .text(`Traveller tier: ${tierLabel(tier)}`, 300, boxTop + 50, { width: 230 });
  doc
    .font('Helvetica')
    .fontSize(8.5)
    .fillColor(MUTED)
    .text('Food 40%  |  Activities 35%  |  Transport 25%', 300, boxTop + 76, { width: 230 });

  doc.y = boxTop + boxHeight + 20;

  doc.fillColor(FOREST).font('Helvetica-Bold').fontSize(14).text('Your itinerary');
  doc.moveDown(0.5);

  if (items.length === 0) {
    doc
      .font('Helvetica-Oblique')
      .fontSize(10)
      .fillColor(MUTED)
      .text('No places or dishes have been saved to this trip yet.');
  } else {
    const byDay = new Map<number, TripItemRow[]>();
    for (const item of items) {
      const list = byDay.get(item.dayNumber) ?? [];
      list.push(item);
      byDay.set(item.dayNumber, list);
    }

    for (const day of [...byDay.keys()].sort((a, b) => a - b)) {
      if (doc.y > 640) doc.addPage();
      doc.moveDown(0.7);
      doc.font('Helvetica-Bold').fontSize(12).fillColor(CLAY).text(`Day ${day}`);

      for (const item of byDay.get(day) ?? []) {
        if (doc.y > 690) doc.addPage();
        doc.moveDown(0.4);
        doc
          .font('Helvetica-Bold')
          .fontSize(10.5)
          .fillColor(FOREST)
          .text(item.itemName ?? 'Removed item');
        doc
          .font('Helvetica')
          .fontSize(8.5)
          .fillColor(MUTED)
          .text(item.itemType === 'place' ? 'Place / activity' : 'Local dish');

        if (item.itemType === 'food' && item.khmerName) {
          if (khmerFont) {
            doc.moveDown(0.1);
            doc.font('Khmer').fontSize(13).fillColor(CLAY).text(item.khmerName);
          }
          if (item.pronunciation) {
            doc
              .font('Helvetica-Oblique')
              .fontSize(9)
              .fillColor(MUTED)
              .text(`Say it: ${item.pronunciation}`);
          }
        }
      }
    }
  }

  if (doc.y > 560) doc.addPage();
  doc.moveDown(1.2);
  doc.font('Helvetica-Bold').fontSize(14).fillColor(FOREST).text('Cambodia travel tips');
  doc.moveDown(0.5);

  const tips = [...TIPS];
  if (!khmerFont) {
    tips.push(
      'Khmer script in this PDF requires a Khmer font on the server. Set PDF_KHMER_FONT_PATH to NotoSansKhmer-Regular.ttf.',
    );
  }

  doc.font('Helvetica').fontSize(9.5).fillColor(INK);
  for (const tip of tips) {
    doc.text(`-  ${tip}`, { lineGap: 2 });
    doc.moveDown(0.25);
  }

  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i += 1) {
    doc.switchToPage(i);
    doc
      .font('Helvetica')
      .fontSize(8)
      .fillColor('#9AA69F')
      .text(
        `Srok Khmer Explorer  |  Page ${i + 1} of ${range.count}`,
        48,
        800,
        { width: 499, align: 'center' },
      );
  }

  doc.end();
}
