import React, { useState } from 'react';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Badge } from './badge';
import { Input } from './input';

export interface TagInputProps {
  value?: string[];
  onChange?: (next: string[]) => void;
  placeholder?: string;
  className?: string;
  id?: string;
}

export const TagInput: React.FC<TagInputProps> = ({
  value = [],
  onChange,
  placeholder = 'Ketik lalu tekan Enter atau koma',
  className,
  id,
}) => {
  const [draft, setDraft] = useState('');

  const addTags = (raw: string) => {
    const parts = raw
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    if (parts.length === 0) return;

    const existingLower = new Set(value.map((v) => v.toLowerCase()));
    const merged = [...value];
    for (const part of parts) {
      if (!existingLower.has(part.toLowerCase())) {
        merged.push(part);
        existingLower.add(part.toLowerCase());
      }
    }
    onChange?.(merged);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      if (draft.trim()) {
        addTags(draft);
        setDraft('');
      }
    } else if (e.key === 'Backspace' && !draft && value.length > 0) {
      onChange?.(value.slice(0, -1));
    }
  };

  const handleBlur = () => {
    if (draft.trim()) {
      addTags(draft);
      setDraft('');
    }
  };

  const handleRemove = (index: number) => {
    onChange?.(value.filter((_, idx) => idx !== index));
  };

  return (
    <div className={cn('space-y-2 w-full min-w-0', className)}>
      <Input
        id={id}
        type="text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        placeholder={placeholder}
      />
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5 w-full min-w-0">
          {value.map((tag, index) => (
            <Badge
              key={`${tag}-${index}`}
              variant="outline"
              className="max-w-full py-1 pl-2.5 pr-1.5 text-xs font-medium bg-accent/[0.12] text-accent border-accent/25"
            >
              <span className="truncate">{tag}</span>
              <button
                type="button"
                aria-label={`Hapus ${tag}`}
                onClick={() => handleRemove(index)}
                className="ml-0.5 rounded-sm p-0.5 text-accent/80 hover:bg-accent/20 hover:text-accent transition-colors"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
};
