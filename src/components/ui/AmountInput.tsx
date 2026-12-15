'use client';

import React from 'react';

interface AmountInputProps {
  value: string;
  onChange: (rawNumericValue: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  required?: boolean;
  id?: string;
}

function formatThousandId(raw: string): string {
  if (!raw) return '';
  const integerPart = /^\d+\.\d{1,2}$/.test(raw.trim()) ? raw.trim().split('.')[0] : raw;
  const digits = integerPart.replace(/\D/g, '');
  if (!digits) return '';
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export default function AmountInput({
  value,
  onChange,
  placeholder = '0',
  className = '',
  disabled = false,
  required = false,
  id,
}: AmountInputProps) {
  const formatted = formatThousandId(value);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, '');
    const normalized = digitsOnly.replace(/^0+(?=\d)/, '');
    onChange(normalized);
  };

  return (
    <input
      id={id}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      placeholder={placeholder}
      value={formatted}
      onChange={handleChange}
      disabled={disabled}
      required={required}
      className={className}
    />
  );
}
