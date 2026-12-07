import { jsPDF } from 'jspdf';
import { InvoiceData } from '../types';
import { formatDisplayDate, formatPkr } from './formatters';

export function downloadInvoicePdf(invoice: InvoiceData): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;
  let y = 20;

  // Top emerald accent bar
  doc.setFillColor(4, 120, 87); // #047857
  doc.rect(0, 0, pageWidth, 4, 'F');

  // Shop Name & Invoice Header
  const shopTitle = invoice.shopName.trim() || 'Online Store';
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(15, 23, 42);
  doc.text(shopTitle, margin, y);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(4, 120, 87);
  doc.text('INVOICE / RASEED', pageWidth - margin, y, { align: 'right' });

  y += 7;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(100, 116, 139);
  doc.text('Cash on Delivery Order Receipt', margin, y);

  const invoiceNo = invoice.invoiceNumber.trim() || 'INV-1001';
  const dateText = formatDisplayDate(invoice.date) || invoice.date;
  doc.text(`No: ${invoiceNo}  |  Date: ${dateText}`, pageWidth - margin, y, {
    align: 'right',
  });

  // Divider
  y += 8;
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.4);
  doc.line(margin, y, pageWidth - margin, y);

  // Customer Block
  y += 10;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text('GAHAK / BILL TO', margin, y);

  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  doc.text(invoice.customerName.trim() || 'Walk-in Customer', margin, y);

  // Items Table Header
  y += 12;
  doc.setFillColor(248, 250, 252);
  doc.rect(margin, y - 5.5, contentWidth, 9, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y + 3.5, pageWidth - margin, y + 3.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);

  const colItemX = margin + 3;
  const colQtyX = margin + contentWidth * 0.56;
  const colRateX = margin + contentWidth * 0.76;
  const colTotalX = pageWidth - margin - 3;

  doc.text('ITEM / CHEEZ', colItemX, y);
  doc.text('QTY', colQtyX, y, { align: 'right' });
  doc.text('RATE', colRateX, y, { align: 'right' });
  doc.text('TOTAL', colTotalX, y, { align: 'right' });

  y += 10;

  const validItems = invoice.items.filter(
    (item) => item.name.trim() !== '' || item.price > 0 || item.quantity > 0
  );

  let subtotal = 0;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);

  if (validItems.length === 0) {
    doc.setTextColor(148, 163, 184);
    doc.text('No items added', colItemX, y);
    y += 10;
  } else {
    for (const item of validItems) {
      if (y > 250) {
        doc.addPage();
        y = 20;
      }

      const qty = Math.max(0, item.quantity || 0);
      const price = Math.max(0, item.price || 0);
      const lineTotal = qty * price;
      subtotal += lineTotal;

      const label = item.name.trim() || 'Item';
      const wrappedName = doc.splitTextToSize(label, contentWidth * 0.48);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(15, 23, 42);
      doc.text(wrappedName, colItemX, y);
      doc.text(String(qty), colQtyX, y, { align: 'right' });
      doc.text(formatPkr(price), colRateX, y, { align: 'right' });
      doc.setFont('helvetica', 'bold');
      doc.text(formatPkr(lineTotal), colTotalX, y, { align: 'right' });

      const rowHeight = Math.max(8, wrappedName.length * 5 + 3);
      y += rowHeight;
      doc.setDrawColor(241, 245, 249);
      doc.line(margin, y - 3, pageWidth - margin, y - 3);
    }
  }

  // Totals Section
  y += 6;
  const delivery = Math.max(0, invoice.deliveryCharges || 0);
  const grandTotal = subtotal + delivery;

  const summaryLabelX = margin + contentWidth * 0.56;
  const summaryValueX = colTotalX;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text('Subtotal (Kul Samaan)', summaryLabelX, y);
  doc.setTextColor(15, 23, 42);
  doc.text(formatPkr(subtotal), summaryValueX, y, { align: 'right' });

  y += 7;
  doc.setTextColor(71, 85, 105);
  doc.text('Delivery Charges', summaryLabelX, y);
  doc.setTextColor(15, 23, 42);
  doc.text(formatPkr(delivery), summaryValueX, y, { align: 'right' });

  y += 5;
  doc.setDrawColor(203, 213, 225);
  doc.line(summaryLabelX - 4, y, pageWidth - margin, y);

  y += 8;
  doc.setFillColor(236, 253, 245); // emerald-50
  doc.rect(summaryLabelX - 4, y - 6, pageWidth - margin - (summaryLabelX - 4), 11, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(4, 120, 87);
  doc.text('TOTAL (Kul Raqam)', summaryLabelX, y + 1);
  doc.text(formatPkr(grandTotal), summaryValueX, y + 1, { align: 'right' });

  // Optional Notes
  if (invoice.notes.trim()) {
    y += 16;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text('NOTE / HIDAYAT', margin, y);
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    const wrappedNotes = doc.splitTextToSize(invoice.notes.trim(), contentWidth);
    doc.text(wrappedNotes, margin, y);
  }

  // Footer
  const footerY = doc.internal.pageSize.getHeight() - 16;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, footerY - 5, pageWidth - margin, footerY - 5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text('Shukriya! Thank you for shopping with us.', margin, footerY);
  doc.text('Generated by Seller Toolkit', pageWidth - margin, footerY, {
    align: 'right',
  });

  const safeShop = shopTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'shop';
  const safeNo = invoiceNo.toLowerCase().replace(/[^a-z0-9-]+/g, '');
  doc.save(`invoice-${safeShop}-${safeNo}.pdf`);
}
