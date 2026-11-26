import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { cn } from '../../lib/utils';
import { Button } from '../ui/button';

interface ThemeToggleProps {
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={toggleTheme}
      aria-label="Ganti tema tampilan"
      title={isDark ? 'Beralih ke mode terang' : 'Beralih ke mode gelap'}
      className={cn('h-10 w-10 rounded-md shrink-0', className)}
    >
      {isDark ? (
        <Sun className="w-4 h-4 transition-transform" />
      ) : (
        <Moon className="w-4 h-4 transition-transform" />
      )}
    </Button>
  );
};
