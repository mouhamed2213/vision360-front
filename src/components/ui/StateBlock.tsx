import { AlertCircle, CheckCircle2, Inbox, Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';

export type StateKind = 'loading' | 'empty' | 'error' | 'success';

export interface StateBlockProps {
  kind: StateKind;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function StateBlock({ kind, title, description, action }: StateBlockProps) {
  return (
    <div
      role={kind === 'error' ? 'alert' : 'status'}
      className="flex flex-col items-start gap-3 rounded-[var(--radius-card)] border border-border bg-surface p-6"
    >
      <div className="flex items-center gap-2.5">
        {kind === 'loading' && (
          <Loader2 className="h-[18px] w-[18px] animate-spin text-ink-muted" strokeWidth={1.5} />
        )}
        {kind === 'empty' && (
          <Inbox className="h-[18px] w-[18px] text-ink-muted" strokeWidth={1.5} />
        )}
        {kind === 'error' && (
          <AlertCircle className="h-[18px] w-[18px] text-error" strokeWidth={1.5} />
        )}
        {kind === 'success' && (
          <CheckCircle2 className="h-[18px] w-[18px] text-success" strokeWidth={1.5} />
        )}
        <h2 className="text-base font-medium text-ink">{title}</h2>
      </div>
      {description ? <p className="max-w-lg text-sm text-ink-secondary">{description}</p> : null}
      {action ? <div className="pt-1">{action}</div> : null}
    </div>
  );
}
