import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: string;
  className?: string;
}

const statusConfig: Record<string, { label: string; className: string }> = {
  pending: {
    label: 'Pending',
    className: 'bg-muted text-muted-foreground',
  },
  received: {
    label: 'Received',
    className: 'bg-info/20 text-info',
  },
  preparing: {
    label: 'Preparing',
    className: 'bg-warning/20 text-warning',
  },
  cooking: {
    label: 'Cooking',
    className: 'bg-orange-500/20 text-orange-500',
  },
  plating: {
    label: 'Plating',
    className: 'bg-purple-500/20 text-purple-500',
  },
  ready: {
    label: 'Ready',
    className: 'bg-success/20 text-success',
  },
  completed: {
    label: 'Completed',
    className: 'bg-success/20 text-success',
  },
  cancelled: {
    label: 'Cancelled',
    className: 'bg-destructive/20 text-destructive',
  },
};

export const StatusBadge = ({ status, className }: StatusBadgeProps) => {
  const config = statusConfig[status.toLowerCase()] || {
    label: status,
    className: 'bg-muted text-muted-foreground',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold',
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  );
};
