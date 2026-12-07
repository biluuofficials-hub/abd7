import React, { useEffect, useState } from 'react';
import { Calculator, FileText } from 'lucide-react';
import { CodCalculator } from './components/CodCalculator';
import { InvoiceMaker } from './components/InvoiceMaker';
import { ActiveTab, CodInputs, CodPreset, InvoiceData } from './types';
import { DEFAULT_COD_INPUTS } from './utils/codMath';
import {
  getTodayIsoDate,
  loadFromStorage,
  saveToStorage,
} from './utils/formatters';

const STORAGE_KEYS = {
  TAB: 'st_active_tab_v1',
  COD_INPUTS: 'st_cod_inputs_v1',
  COD_PRESETS: 'st_cod_presets_v1',
  INVOICE: 'st_invoice_data_v1',
} as const;

const DEFAULT_INVOICE: InvoiceData = {
  invoiceNumber: 'INV-1001',
  date: getTodayIsoDate(),
  shopName: '',
  customerName: '',
  items: [
    {
      id: 'item-initial-1',
      name: '',
      quantity: 1,
      price: 0,
    },
  ],
  deliveryCharges: 250,
  notes: '',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>(() =>
    loadFromStorage<ActiveTab>(STORAGE_KEYS.TAB, 'calculator')
  );

  const [codInputs, setCodInputs] = useState<CodInputs>(() =>
    loadFromStorage<CodInputs>(STORAGE_KEYS.COD_INPUTS, DEFAULT_COD_INPUTS)
  );

  const [presets, setPresets] = useState<CodPreset[]>(() =>
    loadFromStorage<CodPreset[]>(STORAGE_KEYS.COD_PRESETS, [])
  );

  const [invoice, setInvoice] = useState<InvoiceData>(() =>
    loadFromStorage<InvoiceData>(STORAGE_KEYS.INVOICE, DEFAULT_INVOICE)
  );

  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.TAB, activeTab);
  }, [activeTab]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.COD_INPUTS, codInputs);
  }, [codInputs]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.COD_PRESETS, presets);
  }, [presets]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.INVOICE, invoice);
  }, [invoice]);

  const handleSavePreset = (name: string, inputsToSave: CodInputs) => {
    const newPreset: CodPreset = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      inputs: { ...inputsToSave },
      updatedAt: new Date().toISOString(),
    };
    setPresets((prev) => [newPreset, ...prev]);
  };

  const handleDeletePreset = (id: string) => {
    setPresets((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Header */}
      <header className="border-b border-slate-200 bg-white md:sticky md:top-0 md:z-30">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
          <div className="flex items-center gap-2.5 shrink-0">
            {!logoFailed ? (
              <img
                src="/assets/aistudio/abd7_icon_logo_5d799da0.jpeg"
                alt="Seller Toolkit emblem"
                referrerPolicy="no-referrer"
                onError={() => setLogoFailed(true)}
                className="h-8 w-8 rounded-lg object-cover bg-slate-900 shrink-0"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 font-display text-xs font-bold text-amber-400 shrink-0">
                ST
              </div>
            )}
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
              Seller Toolkit
            </span>
          </div>

          {/* Desktop Segmented Tab Switcher */}
          <nav
            aria-label="Primary Tools"
            className="hidden md:flex items-center gap-1 rounded-xl bg-slate-100 p-1"
          >
            <button
              type="button"
              onClick={() => setActiveTab('calculator')}
              className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                activeTab === 'calculator'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calculator className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <span>COD Profit Calculator</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('invoice')}
              className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                activeTab === 'invoice'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <span>Invoice Maker</span>
            </button>
          </nav>

          {/* Desktop Context Action / Subtle Info */}
          <span className="hidden md:inline-block text-xs text-slate-500 whitespace-nowrap shrink-0">
            PKR · Auto-Saved Locally
          </span>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-6xl px-4 pt-5 pb-24 sm:px-6 sm:pt-7 md:pb-14">
        <div className="mb-5 sm:mb-6">
          {activeTab === 'calculator' ? (
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance]">
                COD Munafa Calculator
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Cash on Delivery Profit, Margin &amp; Break-Even Return Rate · Pakistani Sellers ke liye
              </p>
            </div>
          ) : (
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance]">
                Gahak Raseed aur Invoice Maker
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Instant PDF Invoice &amp; WhatsApp Bill · Dukaan aur Customer ke liye
              </p>
            </div>
          )}
        </div>

        {activeTab === 'calculator' ? (
          <CodCalculator
            inputs={codInputs}
            onChangeInputs={setCodInputs}
            presets={presets}
            onSavePreset={handleSavePreset}
            onDeletePreset={handleDeletePreset}
          />
        ) : (
          <InvoiceMaker invoice={invoice} onChangeInvoice={setInvoice} />
        )}
      </main>

      {/* Mobile Fixed Bottom Thumb-Zone Tab Bar */}
      <nav
        aria-label="Mobile Tool Switcher"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden"
      >
        <div className="mx-auto grid h-16 max-w-md grid-cols-2 items-center px-2">
          <button
            type="button"
            onClick={() => setActiveTab('calculator')}
            className={`flex min-h-[48px] flex-col items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
              activeTab === 'calculator'
                ? 'text-emerald-700'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Calculator className="h-5 w-5" aria-hidden="true" />
            <span className="mt-1 text-[11px] font-semibold whitespace-nowrap">
              COD Munafa
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('invoice')}
            className={`flex min-h-[48px] flex-col items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
              activeTab === 'invoice'
                ? 'text-emerald-700'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="h-5 w-5" aria-hidden="true" />
            <span className="mt-1 text-[11px] font-semibold whitespace-nowrap">
              Invoice Maker
            </span>
          </button>
        </div>
      </nav>
    </div>
  );
}
