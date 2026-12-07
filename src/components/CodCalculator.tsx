import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookmarkPlus,
  CheckCircle2,
  RotateCcw,
  Trash2,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { CodInputs, CodPreset } from '../types';
import { calculateCodMetrics, DEFAULT_COD_INPUTS } from '../utils/codMath';
import { formatPercent, formatPkr } from '../utils/formatters';
import { NumericInput } from './NumericInput';

interface CodCalculatorProps {
  inputs: CodInputs;
  onChangeInputs: (next: CodInputs) => void;
  presets: CodPreset[];
  onSavePreset: (name: string, inputs: CodInputs) => void;
  onDeletePreset: (id: string) => void;
}

export const CodCalculator: React.FC<CodCalculatorProps> = ({
  inputs,
  onChangeInputs,
  presets,
  onSavePreset,
  onDeletePreset,
}) => {
  const [presetName, setPresetName] = useState('');
  const [presetSavedNotice, setPresetSavedNotice] = useState(false);

  const metrics = useMemo(() => calculateCodMetrics(inputs), [inputs]);

  const updateField = <K extends keyof CodInputs>(field: K, value: CodInputs[K]) => {
    onChangeInputs({ ...inputs, [field]: value });
  };

  const handleReset = () => {
    onChangeInputs(DEFAULT_COD_INPUTS);
  };

  const handleSavePreset = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = presetName.trim();
    if (!trimmed) return;
    onSavePreset(trimmed, inputs);
    setPresetName('');
    setPresetSavedNotice(true);
    window.setTimeout(() => setPresetSavedNotice(false), 2000);
  };

  const isProfitable = metrics.profitPerOrder > 0;
  const isBreakEven = Math.abs(metrics.profitPerOrder) < 0.5;
  const isNearRisk =
    isProfitable &&
    metrics.breakEvenReturnRate > 0 &&
    inputs.returnRate >= metrics.breakEvenReturnRate * 0.75;

  const returnProgressWidth =
    metrics.breakEvenReturnRate > 0
      ? Math.min(100, (inputs.returnRate / metrics.breakEvenReturnRate) * 100)
      : inputs.returnRate > 0
      ? 100
      : 0;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      {/* Left Column: Inputs & Saved Products */}
      <div className="space-y-6 lg:col-span-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Order ki Tafseel
              </h2>
              <p className="text-xs text-slate-500">
                COD Order Cost &amp; Pricing Inputs
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="whitespace-nowrap">Reset</span>
            </button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3.5 sm:gap-4">
            {/* Product Cost */}
            <div>
              <label htmlFor="cod-product-cost" className="block mb-1.5">
                <span className="block text-sm font-semibold text-slate-900">
                  Kharid Qeemat
                </span>
                <span className="block text-xs text-slate-500">
                  Product Cost (PKR)
                </span>
              </label>
              <NumericInput
                id="cod-product-cost"
                prefix="Rs."
                value={inputs.productCost}
                onChange={(v) => updateField('productCost', v)}
                ariaLabel="Product Cost in PKR"
              />
            </div>

            {/* Selling Price */}
            <div>
              <label htmlFor="cod-selling-price" className="block mb-1.5">
                <span className="block text-sm font-semibold text-slate-900">
                  Farokht Qeemat
                </span>
                <span className="block text-xs text-slate-500">
                  Selling Price (PKR)
                </span>
              </label>
              <NumericInput
                id="cod-selling-price"
                prefix="Rs."
                value={inputs.sellingPrice}
                onChange={(v) => updateField('sellingPrice', v)}
                ariaLabel="Selling Price in PKR"
              />
            </div>

            {/* Delivery Charge */}
            <div>
              <label htmlFor="cod-delivery-charge" className="block mb-1.5">
                <span className="block text-sm font-semibold text-slate-900">
                  Delivery Charges
                </span>
                <span className="block text-xs text-slate-500">
                  Courier Fee (PKR)
                </span>
              </label>
              <NumericInput
                id="cod-delivery-charge"
                prefix="Rs."
                value={inputs.deliveryCharge}
                onChange={(v) => updateField('deliveryCharge', v)}
                ariaLabel="Delivery Charge in PKR"
              />
            </div>

            {/* Packaging */}
            <div>
              <label htmlFor="cod-packaging" className="block mb-1.5">
                <span className="block text-sm font-semibold text-slate-900">
                  Packing Kharch
                </span>
                <span className="block text-xs text-slate-500">
                  Packaging Cost (PKR)
                </span>
              </label>
              <NumericInput
                id="cod-packaging"
                prefix="Rs."
                value={inputs.packaging}
                onChange={(v) => updateField('packaging', v)}
                ariaLabel="Packaging Cost in PKR"
              />
            </div>

            {/* Ad Cost per Order */}
            <div>
              <label htmlFor="cod-ad-cost" className="block mb-1.5">
                <span className="block text-sm font-semibold text-slate-900">
                  Ad Kharch / Order
                </span>
                <span className="block text-xs text-slate-500">
                  Ad Cost per Order (PKR)
                </span>
              </label>
              <NumericInput
                id="cod-ad-cost"
                prefix="Rs."
                value={inputs.adCost}
                onChange={(v) => updateField('adCost', v)}
                ariaLabel="Ad Cost per Order in PKR"
              />
            </div>

            {/* Return Rate % */}
            <div>
              <label htmlFor="cod-return-rate" className="block mb-1.5">
                <span className="block text-sm font-semibold text-slate-900">
                  Return Shara (%)
                </span>
                <span className="block text-xs text-slate-500">
                  Return / RTO Rate (%)
                </span>
              </label>
              <NumericInput
                id="cod-return-rate"
                suffix="%"
                max={100}
                allowDecimal
                value={inputs.returnRate}
                onChange={(v) => updateField('returnRate', v)}
                ariaLabel="Return Rate Percentage"
              />
            </div>
          </div>

          {/* Interactive Return Rate Slider */}
          <div className="mt-5 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700">
                Return Shara Check (RTO Slider)
              </span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {formatPercent(inputs.returnRate, 0)}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={80}
              step={1}
              aria-label="Adjust return rate percentage"
              value={Math.min(80, Math.round(inputs.returnRate))}
              onChange={(e) => updateField('returnRate', Number(e.target.value))}
              className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-emerald-700"
            />
            <div className="mt-1 flex justify-between text-[11px] text-slate-400 tabular-nums">
              <span>0% (Best)</span>
              <span>25% (Avg PK)</span>
              <span>50%</span>
              <span>80%</span>
            </div>
          </div>
        </section>

        {/* Saved Product Presets (localStorage) */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-baseline justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Mehfooz Products
              </h3>
              <p className="text-xs text-slate-500">
                Save products locally for quick profit checks
              </p>
            </div>
            <span className="text-xs text-slate-400 tabular-nums">
              {presets.length} saved
            </span>
          </div>

          <form onSubmit={handleSavePreset} className="mt-4 flex gap-2">
            <input
              type="text"
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              placeholder="Product ka naam (e.g. Smart Watch)"
              aria-label="Product preset name"
              className="min-h-[44px] flex-1 rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
            />
            <button
              type="submit"
              disabled={!presetName.trim()}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
            >
              <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
              <span className="whitespace-nowrap">Save</span>
            </button>
          </form>

          {presetSavedNotice && (
            <p className="mt-2 text-xs font-medium text-emerald-700">
              Product localStorage mein save ho gaya hai.
            </p>
          )}

          {presets.length > 0 ? (
            <div className="mt-4 divide-y divide-slate-100 border-t border-slate-100">
              {presets.map((preset) => (
                <div
                  key={preset.id}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <button
                    type="button"
                    onClick={() => onChangeInputs(preset.inputs)}
                    className="min-h-[44px] flex-1 text-left transition-colors hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-lg px-1"
                  >
                    <span className="block text-sm font-semibold text-slate-900">
                      {preset.name}
                    </span>
                    <span className="block text-xs text-slate-500 tabular-nums">
                      Sale {formatPkr(preset.inputs.sellingPrice)} · Cost{' '}
                      {formatPkr(preset.inputs.productCost)} · RTO{' '}
                      {preset.inputs.returnRate}%
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeletePreset(preset.id)}
                    aria-label={`Delete preset ${preset.name}`}
                    className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-400">
              Abhi koi product save nahi hai. Upar naam likh kar Save dabayein.
            </p>
          )}
        </section>
      </div>

      {/* Right Column: Live Profit Results & 100-Order Projection */}
      <div className="space-y-6 lg:col-span-6 lg:sticky lg:top-20">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Munafa ka Nateeja
              </h2>
              <p className="text-xs text-slate-500">
                Live COD Profit &amp; Break-Even Analysis
              </p>
            </div>
            <div
              className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                isBreakEven
                  ? 'text-amber-700'
                  : isProfitable
                  ? isNearRisk
                    ? 'text-amber-700'
                    : 'text-emerald-700'
                  : 'text-red-600'
              }`}
            >
              {isProfitable && !isNearRisk && (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Munafa (Profitable)</span>
                </>
              )}
              {isProfitable && isNearRisk && (
                <>
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Khatre ke Qareeb (Tight Margin)</span>
                </>
              )}
              {!isProfitable && (
                <>
                  <TrendingDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Nuqsan (Loss)</span>
                </>
              )}
            </div>
          </div>

          {/* Primary KPI: Profit per Order */}
          <div className="mt-5">
            <p className="text-sm font-semibold text-slate-700">
              Fi Order Khali Munafa
            </p>
            <p className="text-xs text-slate-500">
              Net Profit per Dispatched Order (after RTO loss)
            </p>
            <div className="mt-2 flex items-baseline gap-3">
              <span
                className={`font-mono text-3xl sm:text-4xl font-bold tracking-tight tabular-nums ${
                  isProfitable ? 'text-emerald-700' : 'text-red-600'
                }`}
              >
                {formatPkr(metrics.profitPerOrder, false)}
              </span>
              <span className="text-xs text-slate-500 tabular-nums">
                ({formatPkr(metrics.deliveredProfitAtZeroReturn)} at 0% RTO)
              </span>
            </div>
          </div>

          {/* Secondary Metrics: Margin & Break-Even Return Rate */}
          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-5">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <TrendingUp className="h-3.5 w-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                <span>Munafa Margin</span>
              </div>
              <p className="text-[11px] text-slate-500">
                Net Profit Margin
              </p>
              <p
                className={`mt-1.5 font-mono text-2xl font-bold tabular-nums ${
                  metrics.profitMargin >= 0 ? 'text-slate-900' : 'text-red-600'
                }`}
              >
                {formatPercent(metrics.profitMargin, 1)}
              </p>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0" aria-hidden="true" />
                <span>Break-Even Return</span>
              </div>
              <p className="text-[11px] text-slate-500">
                Max Safe Return Rate
              </p>
              <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                {formatPercent(metrics.breakEvenReturnRate, 1)}
              </p>
            </div>
          </div>

          {/* Return Risk Gauge */}
          <div className="mt-5 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600">
                Aapki Return Shara vs Break-Even Had
              </span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {formatPercent(inputs.returnRate, 1)} /{' '}
                {formatPercent(metrics.breakEvenReturnRate, 1)}
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-200 ${
                  !isProfitable
                    ? 'bg-red-600'
                    : isNearRisk
                    ? 'bg-amber-500'
                    : 'bg-emerald-600'
                }`}
                style={{ width: `${Math.max(4, returnProgressWidth)}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-slate-500">
              {metrics.breakEvenReturnRate <= 0
                ? 'Selling price cost aur kharchon se kam hai — qeemat barhayein.'
                : inputs.returnRate < metrics.breakEvenReturnRate
                ? `Agar returns ${formatPercent(metrics.breakEvenReturnRate, 1)} se kam rahein toh aap munafe mein hain.`
                : `Returns break-even (${formatPercent(metrics.breakEvenReturnRate, 1)}) se zyada hain — har order par nuqsan ho raha hai.`}
            </p>
          </div>
        </section>

        {/* 100 Orders Projection Table */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-baseline justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                100 Orders ka Andaza
              </h3>
              <p className="text-xs text-slate-500">
                100 Dispatched Orders Projection
              </p>
            </div>
            <span className="text-xs text-slate-500 tabular-nums">
              {metrics.projected100.deliveredOrders} Delivered ·{' '}
              {metrics.projected100.returnedOrders} Returned
            </span>
          </div>

          <dl className="mt-4 divide-y divide-slate-100 text-sm">
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-slate-600">
                Kul Aamdani <span className="text-xs text-slate-400">· Collected Revenue</span>
              </dt>
              <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                {formatPkr(metrics.projected100.totalRevenue)}
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-slate-600">
                Samaan ki Qeemat <span className="text-xs text-slate-400">· Delivered COGS</span>
              </dt>
              <dd className="font-mono font-medium text-slate-700 tabular-nums">
                -{formatPkr(metrics.projected100.totalProductCost)}
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-slate-600">
                Delivery + Packing <span className="text-xs text-slate-400">· All 100 Parcels</span>
              </dt>
              <dd className="font-mono font-medium text-slate-700 tabular-nums">
                -{formatPkr(
                  metrics.projected100.totalCourierCost +
                    metrics.projected100.totalPackagingCost
                )}
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-slate-600">
                Kul Ad Kharch <span className="text-xs text-slate-400">· Total Ad Spend</span>
              </dt>
              <dd className="font-mono font-medium text-slate-700 tabular-nums">
                -{formatPkr(metrics.projected100.totalAdCost)}
              </dd>
            </div>
            <div className="flex items-center justify-between pt-3 pb-1">
              <dt className="font-semibold text-slate-900">
                Kul Khali Munafa <span className="text-xs font-normal text-slate-500">· Net Profit (100 Orders)</span>
              </dt>
              <dd
                className={`font-mono text-base font-bold tabular-nums ${
                  metrics.projected100.netProfit >= 0
                    ? 'text-emerald-700'
                    : 'text-red-600'
                }`}
              >
                {formatPkr(metrics.projected100.netProfit)}
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
};
