import { IconButton } from '@/components/ui/IconButton';
import { formatMonthYear } from '@/lib/format';
import { ChevronIcon } from '@/components/layout/icons';

interface MonthNavProps {
  date: Date;
  onChange: (date: Date) => void;
}

export function MonthNav({ date, onChange }: MonthNavProps) {
  const now = new Date();
  const isCurrentMonth =
    date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();

  const shift = (delta: number) => {
    onChange(new Date(date.getFullYear(), date.getMonth() + delta, 1));
  };

  return (
    <div className="month-nav">
      <IconButton label="Previous month" onClick={() => shift(-1)}>
        <ChevronIcon style={{ transform: 'rotate(180deg)' }} />
      </IconButton>
      <span className="month-nav-label">{formatMonthYear(date)}</span>
      <IconButton label="Next month" onClick={() => shift(1)} disabled={isCurrentMonth}>
        <ChevronIcon />
      </IconButton>
    </div>
  );
}
