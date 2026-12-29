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
  const LEFT = 48;
  const WIDTH = 499;
  const BOTTOM = 770;

  // Start a new page if the next block would not fit on this one.
  const ensure = (height: number) => {
    if (doc.y + height > BOTTOM) doc.addPage();
  };
  const heading = (title: string) => {
    ensure(80);
    doc.font('Helvetica-Bold').fontSize(16).fillColor(FOREST).text(title, LEFT, doc.y, { width: WIDTH });
    doc.moveDown(0.5);
  };

  doc.font('Helvetica-Bold').fontSize(24).fillColor(FOREST).text('Srok Khmer Explorer', LEFT);
  doc.font('Helvetica').fontSize(11).fillColor(MUTED).text('Places, activities and local food across Cambodia');
  doc.moveDown(0.6);
  doc.moveTo(LEFT, doc.y).lineTo(LEFT + WIDTH, doc.y).lineWidth(2).strokeColor(GOLD).stroke();
  doc.moveDown(1);

  doc.font('Helvetica-Bold').fontSize(20).fillColor(FOREST).text(trip.tripName, LEFT, doc.y, { width: WIDTH });
  doc.font('Helvetica').fontSize(10).fillColor(MUTED).text(`Offline travel plan - generated ${new Date().toLocaleDateString('en-GB')}`);
  doc.moveDown(1);

  // Budget summary: three equal columns.
  const boxTop = doc.y;
  doc.roundedRect(LEFT, boxTop, WIDTH, 92, 10).fill('#F3F7F4');
  const stats = [
    ['PER DAY', `$${dailyUsd.toFixed(2)}`, `about ${Math.round(dailyUsd * 4000).toLocaleString('en-US')} KHR`],
    ['TOTAL BUDGET', `$${trip.totalBudgetUsd.toFixed(2)}`, `${trip.days} days, ${trip.includeHotel ? 'hotel included' : 'no hotel'}`],
    ['TRAVEL STYLE', tierLabel(tier), 'Food 40%, fun 35%, transport 25%'],
  ];
  stats.forEach(([label, value, note], i) => {
    const x = LEFT + 16 + i * 163;
    doc.font('Helvetica-Bold').fontSize(9).fillColor(CLAY).text(label!, x, boxTop + 16, { width: 155 });
    doc.fontSize(i === 2 ? 13 : 20).fillColor(FOREST).text(value!, x, boxTop + (i === 2 ? 36 : 32), { width: 155 });
    doc.font('Helvetica').fontSize(9).fillColor(INK).text(note!, x, boxTop + 62, { width: 155 });
  });
  doc.y = boxTop + 116;

  heading('Your itinerary');
  const lastDay = Math.max(trip.days, ...items.map((item) => item.dayNumber));
  for (let day = 1; day <= lastDay; day += 1) {
    const list = items.filter((item) => item.dayNumber === day);
    ensure(70);
    const bandTop = doc.y;
    doc.roundedRect(LEFT, bandTop, WIDTH, 24, 6).fill(FOREST);
    doc.font('Helvetica-Bold').fontSize(12).fillColor('#FFFFFF').text(`Day ${day}`, LEFT + 12, bandTop + 7);
    doc.y = bandTop + 32;

    if (list.length === 0) {
      doc.font('Helvetica-Oblique').fontSize(11).fillColor(MUTED).text('Nothing saved yet - a free day.', LEFT + 12, doc.y, { width: WIDTH - 24 });
      doc.moveDown(0.8);
      continue;
    }
    for (const item of list) {
      ensure(62);
      doc.font('Helvetica-Bold').fontSize(13).fillColor(INK).text(item.itemName ?? 'Removed item', LEFT + 12, doc.y, { width: WIDTH - 24 });
      doc.font('Helvetica').fontSize(10).fillColor(MUTED).text(item.itemType === 'place' ? 'Place / activity' : 'Local dish');
      if (item.itemType === 'food') {
        if (khmerFont && item.khmerName) doc.font('Khmer').fontSize(14).fillColor(CLAY).text(item.khmerName);
        if (item.pronunciation) doc.font('Helvetica-Oblique').fontSize(10).fillColor(MUTED).text(`Say it: ${item.pronunciation}`);
      }
      doc.moveDown(0.6);
    }
  }

  doc.moveDown(0.8);
  heading('Cambodia travel tips');
  for (const tip of TIPS) {
    doc.font('Helvetica').fontSize(11);
    ensure(doc.heightOfString(tip, { width: WIDTH - 16, lineGap: 3 }) + 8);
    const top = doc.y;
    doc.circle(LEFT + 4, top + 5, 2).fill(GOLD);
    doc.fillColor(INK).text(tip, LEFT + 16, top, { width: WIDTH - 16, lineGap: 3 });
    doc.moveDown(0.4);
  }

  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i += 1) {
    doc.switchToPage(i);
    // Text below the bottom margin would otherwise create a blank page.
    doc.page.margins.bottom = 0;
    doc.font('Helvetica').fontSize(8).fillColor('#9AA69F').text(
      `Srok Khmer Explorer  |  Page ${i + 1} of ${range.count}`,
      LEFT,
      806,
      { width: WIDTH, align: 'center', lineBreak: false },
    );
  }

  doc.end();
}