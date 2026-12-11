import { formatXof } from '../../lib/format';

export interface PriceProps {
  amountXof: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses = {
  sm: 'text-sm font-medium',
  md: 'text-base font-medium',
  lg: 'text-2xl font-medium',
};

export function Price({ amountXof, size = 'md', className = '' }: PriceProps) {
  return (
    <span className={['tabular-nums text-ink', sizeClasses[size], className].join(' ')}>
      {formatXof(amountXof)}
    </span>
  );
}
