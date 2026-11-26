import * as React from 'react';
import { formatRupiahInput, parseRupiahInput } from '../../utils/formatters';
import { cn } from '../../lib/utils';
import { Input } from './input';

export interface RupiahInputProps
  extends Omit<React.ComponentProps<'input'>, 'value' | 'onChange' | 'type'> {
  value?: number | null;
  onChange?: (value: number | undefined) => void;
  allowEmpty?: boolean;
}

export const RupiahInput = React.forwardRef<HTMLInputElement, RupiahInputProps>(
  ({ value, onChange, allowEmpty = false, className, placeholder = 'Rp0', ...props }, ref) => {
    const displayValue =
      value === undefined || value === null ? '' : formatRupiahInput(value);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      const digitsOnly = raw.replace(/\D/g, '');
      if (!digitsOnly) {
        onChange?.(allowEmpty ? undefined : 0);
        return;
      }
      onChange?.(parseRupiahInput(digitsOnly));
    };

    return (
      <Input
        ref={ref}
        type="text"
        inputMode="numeric"
        value={displayValue}
        onChange={handleChange}
        placeholder={placeholder}
        className={cn('tabular-nums text-sm', className)}
        {...props}
      />
    );
  }
);
RupiahInput.displayName = 'RupiahInput';
