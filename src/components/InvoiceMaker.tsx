import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FilePlus2,
  MessageCircle,
  Plus,
  Trash2,
} from 'lucide-react';
import { InvoiceData, InvoiceItem } from '../types';
import {
  formatDisplayDate,
  formatPkr,
  getTodayIsoDate,
} from '../utils/formatters';
import { downloadInvoicePdf } from '../utils/pdfGenerator';
import { NumericInput } from './NumericInput';

interface InvoiceMakerProps {
  invoice: InvoiceData;
  onChangeInvoice: (next: InvoiceData) => void;
}

function createEmptyItem(): InvoiceItem {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: '',
    quantity: 1,
    price: 0,
  };
}

function incrementInvoiceNumber(current: string): string {
  const match = current.match(/^(.*?)(\d+)$/);
  if (!match) return `INV-${Math.floor(1000 + Math.random() * 9000)}`;
  const prefix = match[1];
  const num = Number(match[2]) + 1;
  return `${prefix}${String(num).padStart(match[2].length, '0')}`;
}

export const InvoiceMaker: React.FC<InvoiceMakerProps> = ({
  invoice,
  onChangeInvoice,
}) => {
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [pdfNotice, setPdfNotice] = useState(false);

  const itemsSubtotal = useMemo(
    () =>
      invoice.items.reduce(
        (sum, item) =>
          sum + Math.max(0, item.quantity || 0) * Math.max(0, item.price || 0),
        0
      ),
    [invoice.items]
  );

  const grandTotal = itemsSubtotal + Math.max(0, invoice.deliveryCharges || 0);

  const updateField = <K extends keyof InvoiceData>(
    field: K,
    value: InvoiceData[K]
  ) => {
    onChangeInvoice({ ...invoice, [field]: value });
  };

  const updateItem = (id: string, patch: Partial<InvoiceItem>) => {
    onChangeInvoice({
      ...invoice,
      items: invoice.items.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    });
  };

  const addItem = () => {
    onChangeInvoice({
      ...invoice,
      items: [...invoice.items, createEmptyItem()],
    });
  };

  const removeItem = (id: string) => {
    if (invoice.items.length <= 1) {
      onChangeInvoice({
        ...invoice,
        items: [createEmptyItem()],
      });
      return;
    }
    onChangeInvoice({
      ...invoice,
      items: invoice.items.filter((item) => item.id !== id),
    });
  };

  const handleNewInvoice = () => {
    onChangeInvoice({
      invoiceNumber: incrementInvoiceNumber(invoice.invoiceNumber),
      date: getTodayIsoDate(),
      shopName: invoice.shopName, // Preserve shop name
      customerName: '',
      items: [createEmptyItem()],
      deliveryCharges: invoice.deliveryCharges,
      notes: '',
    });
  };

  const whatsappMessage = useMemo(() => {
    const shop = invoice.shopName.trim() || 'Online Store';
    const customer = invoice.customerName.trim() || 'Valued Customer';
    const invNo = invoice.invoiceNumber.trim() || 'INV-1001';
    const dateStr = formatDisplayDate(invoice.date) || invoice.date;

    const validItems = invoice.items.filter(
      (item) => item.name.trim() !== '' || item.price > 0
    );

    const itemLines =
      validItems.length > 0
        ? validItems
            .map((item, idx) => {
              const title = item.name.trim() || `Item ${idx + 1}`;
              const lineTotal = item.quantity * item.price;
              return `${idx + 1}. ${title} (${item.quantity} x ${formatPkr(
                item.price
              )}) = *${formatPkr(lineTotal)}*`;
            })
            .join('\n')
        : '1. Order Item = Rs. 0';

    const lines = [
      `*${shop}* — Order Invoice`,
      `Raseed #: ${invNo} | Date: ${dateStr}`,
      `Gahak (Customer): *${customer}*`,
      '',
      '*Items / Samaan:*',
      itemLines,
      '',
      `Subtotal: ${formatPkr(itemsSubtotal)}`,
      `Delivery Charges: ${formatPkr(invoice.deliveryCharges)}`,
      `*Kul Raqam (Total): ${formatPkr(grandTotal)}*`,
    ];

    if (invoice.notes.trim()) {
      lines.push('', `Note: ${invoice.notes.trim()}`);
    }

    lines.push('', 'Shukriya! Thank you for your order.');
    return lines.join('\n');
  }, [invoice, itemsSubtotal, grandTotal]);

  const whatsappHref = useMemo(
    () => `https://wa.me/?text=${encodeURIComponent(whatsappMessage)}`,
    [whatsappMessage]
  );

  const handleDownloadPdf = () => {
    downloadInvoicePdf(invoice);
    setPdfNotice(true);
    window.setTimeout(() => setPdfNotice(false), 2200);
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      {/* Left Column: Invoice Form */}
      <div className="space-y-6 lg:col-span-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Invoice ki Maloomat
              </h2>
              <p className="text-xs text-slate-500">
                Shop, Customer &amp; Order Details
              </p>
            </div>
            <button
              type="button"
              onClick={handleNewInvoice}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="whitespace-nowrap">Nayi Raseed</span>
            </button>
          </div>

          <div className="mt-5 space-y-4">
            {/* Shop Name & Customer Name */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="inv-shop-name" className="block mb-1.5">
                  <span className="block text-sm font-semibold text-slate-900">
                    Dukaan ka Naam
                  </span>
                  <span className="block text-xs text-slate-500">
                    Shop / Brand Name
                  </span>
                </label>
                <input
                  id="inv-shop-name"
                  type="text"
                  value={invoice.shopName}
                  onChange={(e) => updateField('shopName', e.target.value)}
                  placeholder="e.g. Lahore Mart"
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
                />
              </div>

              <div>
                <label htmlFor="inv-customer-name" className="block mb-1.5">
                  <span className="block text-sm font-semibold text-slate-900">
                    Gahak ka Naam
                  </span>
                  <span className="block text-xs text-slate-500">
                    Customer Name
                  </span>
                </label>
                <input
                  id="inv-customer-name"
                  type="text"
                  value={invoice.customerName}
                  onChange={(e) => updateField('customerName', e.target.value)}
                  placeholder="e.g. Ahmed Raza"
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
                />
              </div>
            </div>

            {/* Invoice # & Date */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="inv-number" className="block mb-1.5">
                  <span className="block text-sm font-semibold text-slate-900">
                    Raseed Number
                  </span>
                  <span className="block text-xs text-slate-500">
                    Invoice #
                  </span>
                </label>
                <input
                  id="inv-number"
                  type="text"
                  value={invoice.invoiceNumber}
                  onChange={(e) => updateField('invoiceNumber', e.target.value)}
                  placeholder="INV-1001"
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3.5 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
                />
              </div>

              <div>
                <label htmlFor="inv-date" className="block mb-1.5">
                  <span className="block text-sm font-semibold text-slate-900">
                    Tareekh
                  </span>
                  <span className="block text-xs text-slate-500">
                    Invoice Date
                  </span>
                </label>
                <input
                  id="inv-date"
                  type="date"
                  value={invoice.date}
                  onChange={(e) => updateField('date', e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
                />
              </div>
            </div>
          </div>

          {/* Items Section */}
          <div className="mt-6 border-t border-slate-100 pt-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Samaan ki List
                </h3>
                <p className="text-xs text-slate-500">
                  Items, Quantity &amp; Price (PKR)
                </p>
              </div>
              <button
                type="button"
                onClick={addItem}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span className="whitespace-nowrap">Item Jorein</span>
              </button>
            </div>

            <div className="mt-4 divide-y divide-slate-100">
              {invoice.items.map((item, index) => {
                const lineTotal =
                  Math.max(0, item.quantity || 0) * Math.max(0, item.price || 0);
                return (
                  <div key={item.id} className="py-3.5 first:pt-1">
                    <div className="flex items-center gap-2">
                      <div className="flex-1">
                        <label
                          htmlFor={`item-name-${item.id}`}
                          className="sr-only"
                        >
                          Item {index + 1} Name
                        </label>
                        <input
                          id={`item-name-${item.id}`}
                          type="text"
                          value={item.name}
                          onChange={(e) =>
                            updateItem(item.id, { name: e.target.value })
                          }
                          placeholder={`Cheez #${index + 1} (e.g. Cotton Kurti)`}
                          className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        aria-label={`Remove item ${index + 1}`}
                        className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-2.5 grid grid-cols-12 items-center gap-2.5">
                      <div className="col-span-4">
                        <label
                          htmlFor={`item-qty-${item.id}`}
                          className="block text-[11px] font-medium text-slate-500 mb-1"
                        >
                          Tadaad (Qty)
                        </label>
                        <NumericInput
                          id={`item-qty-${item.id}`}
                          min={1}
                          value={item.quantity}
                          onChange={(v) =>
                            updateItem(item.id, { quantity: Math.max(1, v) })
                          }
                          ariaLabel={`Item ${index + 1} Quantity`}
                        />
                      </div>
                      <div className="col-span-5">
                        <label
                          htmlFor={`item-price-${item.id}`}
                          className="block text-[11px] font-medium text-slate-500 mb-1"
                        >
                          Qeemat (Price)
                        </label>
                        <NumericInput
                          id={`item-price-${item.id}`}
                          prefix="Rs."
                          value={item.price}
                          onChange={(v) => updateItem(item.id, { price: v })}
                          ariaLabel={`Item ${index + 1} Price`}
                        />
                      </div>
                      <div className="col-span-3 text-right">
                        <span className="block text-[11px] font-medium text-slate-400">
                          Total
                        </span>
                        <span className="mt-1.5 block font-mono text-sm font-semibold text-slate-900 tabular-nums truncate">
                          {formatPkr(lineTotal)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Delivery Charges & Notes */}
          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
            <div>
              <label htmlFor="inv-delivery" className="block mb-1.5">
                <span className="block text-sm font-semibold text-slate-900">
                  Delivery Charges
                </span>
                <span className="block text-xs text-slate-500">
                  Courier / Shipping Fee (PKR)
                </span>
              </label>
              <NumericInput
                id="inv-delivery"
                prefix="Rs."
                value={invoice.deliveryCharges}
                onChange={(v) => updateField('deliveryCharges', v)}
                ariaLabel="Delivery Charges in PKR"
              />
            </div>

            <div>
              <label htmlFor="inv-notes" className="block mb-1.5">
                <span className="block text-sm font-semibold text-slate-900">
                  Note / Hidayat
                </span>
                <span className="block text-xs text-slate-500">
                  Optional Invoice Note
                </span>
              </label>
              <input
                id="inv-notes"
                type="text"
                value={invoice.notes}
                onChange={(e) => updateField('notes', e.target.value)}
                placeholder="e.g. Cash on Delivery · Open Parcel"
                className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
              />
            </div>
          </div>
        </section>
      </div>

      {/* Right Column: Live Receipt Preview & Export Actions */}
      <div className="space-y-4 lg:col-span-6 lg:sticky lg:top-20">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="h-1.5 w-full bg-emerald-700" />
          <div className="p-5 sm:p-6">
            {/* Receipt Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="min-w-0">
                <p className="text-xs font-medium text-emerald-700">
                  Raseed ka Namoona · Invoice Preview
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-slate-900 truncate">
                  {invoice.shopName.trim() || 'Aapki Dukaan'}
                </h3>
                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 tabular-nums">
                  <span>{invoice.invoiceNumber.trim() || 'INV-1001'}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatDisplayDate(invoice.date) || 'Today'}</span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="block text-[11px] font-medium text-slate-400">
                  Gahak / Customer
                </span>
                <span className="mt-0.5 block text-sm font-semibold text-slate-900">
                  {invoice.customerName.trim() || 'Walk-in Customer'}
                </span>
              </div>
            </div>

            {/* Receipt Items Table */}
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="py-2 pr-2 font-semibold">Item / Cheez</th>
                    <th className="py-2 px-2 text-right font-semibold">Qty</th>
                    <th className="py-2 px-2 text-right font-semibold">Rate</th>
                    <th className="py-2 pl-2 text-right font-semibold">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {invoice.items.map((item, idx) => {
                    const lineTotal =
                      Math.max(0, item.quantity || 0) *
                      Math.max(0, item.price || 0);
                    return (
                      <tr key={item.id}>
                        <td className="py-2.5 pr-2 font-medium text-slate-900">
                          {item.name.trim() || `Item ${idx + 1}`}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono text-slate-600 tabular-nums">
                          {item.quantity}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono text-slate-600 tabular-nums">
                          {formatPkr(item.price)}
                        </td>
                        <td className="py-2.5 pl-2 text-right font-mono font-semibold text-slate-900 tabular-nums">
                          {formatPkr(lineTotal)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Totals Breakdown */}
            <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm">
              <div className="flex items-center justify-between text-slate-600">
                <span>
                  Subtotal <span className="text-xs text-slate-400">· Kul Samaan</span>
                </span>
                <span className="font-mono font-medium text-slate-900 tabular-nums">
                  {formatPkr(itemsSubtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Delivery Charges</span>
                <span className="font-mono font-medium text-slate-900 tabular-nums">
                  {formatPkr(invoice.deliveryCharges)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <div>
                  <span className="block font-display text-base font-bold text-slate-900">
                    Kul Raqam
                  </span>
                  <span className="block text-xs text-slate-500">
                    Grand Total (PKR)
                  </span>
                </div>
                <span className="font-mono text-2xl font-bold text-emerald-700 tabular-nums">
                  {formatPkr(grandTotal)}
                </span>
              </div>
            </div>

            {invoice.notes.trim() && (
              <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
                Note: {invoice.notes.trim()}
              </p>
            )}
          </div>
        </section>

        {/* Action Buttons: Download PDF & WhatsApp Share */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
          >
            {pdfNotice ? (
              <>
                <Check className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">PDF Downloaded!</span>
              </>
            ) : (
              <>
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">Download PDF</span>
              </>
            )}
          </button>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
          >
            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">WhatsApp par Bhejein</span>
          </a>
        </div>

        <button
          type="button"
          onClick={handleCopyText}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
        >
          {copiedNotice ? (
            <>
              <Check className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
              <span>WhatsApp Invoice Text Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Copy WhatsApp Message Text</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
