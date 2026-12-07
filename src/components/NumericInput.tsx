import React, { useEffect, useState } from 'react';

interface NumericInputProps {
  id: string;
  value: number;
  onChange: (value: number) => void;
  prefix?: string;
  suffix?: string;
  placeholder?: string;
  min?: number;
  max?: number;
  step?: string;
  allowDecimal?: boolean;
  ariaLabel?: string;
  className?: string;
}

export const NumericInput: React.FC<NumericInputProps> = ({
  id,
  value,
  onChange,
  prefix,
  suffix,
  placeholder = '0',
  min = 0,
  max,
  allowDecimal = false,
  ariaLabel,
  className = '',
}) => {
  const [rawValue, setRawValue] = useState<string>(String(value));
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (!isFocused) {
      setRawValue(String(value));
    }
  }, [value, isFocused]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    const pattern = allowDecimal ? /^\d*\.?\d*$/ : /^\d*$/;
    if (!pattern.test(next)) return;

    setRawValue(next);

    if (next === '' || next === '.') {
      onChange(0);
      return;
    }

    let num = Number(next);
    if (!Number.isFinite(num)) return;
    if (min !== undefined && num < min) num = min;
    if (max !== undefined && num > max) num = max;
    onChange(num);
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(true);
    if (value === 0) {
      setRawValue('');
    } else {
      e.target.select();
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    let clamped = Number(rawValue);
    if (!Number.isFinite(clamped) || rawValue.trim() === '') {
      clamped = min ?? 0;
    }
    if (min !== undefined && clamped < min) clamped = min;
    if (max !== undefined && clamped > max) clamped = max;
    onChange(clamped);
    setRawValue(String(clamped));
  };

  return (
    <div
      className={`flex items-center min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 transition-colors focus-within:border-emerald-600 focus-within:ring-2 focus-within:ring-emerald-600/15 ${className}`}
    >
      {prefix && (
        <span className="mr-1.5 select-none text-xs font-medium text-slate-400 shrink-0">
          {prefix}
        </span>
      )}
      <input
        id={id}
        type="text"
        inputMode={allowDecimal ? 'decimal' : 'numeric'}
        aria-label={ariaLabel}
        value={rawValue}
        placeholder={placeholder}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        className="w-full min-w-0 bg-transparent py-2 font-mono text-sm font-medium text-slate-900 tabular-nums placeholder:text-slate-300 focus:outline-none"
      />
      {suffix && (
        <span className="ml-1.5 select-none text-xs font-medium text-slate-400 shrink-0">
          {suffix}
        </span>
      )}
    </div>
  );
};
