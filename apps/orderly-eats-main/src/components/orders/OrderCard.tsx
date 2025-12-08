import { motion } from 'framer-motion';
import { Clock, ChefHat } from 'lucide-react';
import { Order } from '@/lib/api/rest';
import { StatusBadge } from './StatusBadge';
import { cn } from '@/lib/utils';

interface OrderCardProps {
  order: Order;
  onClick?: () => void;
  className?: string;
}

export const OrderCard = ({ order, onClick, className }: OrderCardProps) => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -2 }}
      onClick={onClick}
      className={cn(
        'cursor-pointer rounded-xl border border-border bg-card p-4 transition-all duration-200 hover:border-gold/30 hover:shadow-lg',
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-display text-lg font-semibold text-foreground">
              Order #{order.id}
            </span>
            <StatusBadge status={order.status} />
          </div>
          {order.customer_name && (
            <p className="mt-1 text-sm text-muted-foreground">
              {order.customer_name}
            </p>
          )}
        </div>
        <span className="font-semibold text-gold">{formatPrice(order.total)}</span>
      </div>

      <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-1">
          <Clock className="h-4 w-4" />
          {formatDate(order.created_at)}
        </div>
        <div className="flex items-center gap-1">
          <ChefHat className="h-4 w-4" />
          {order.items.length} items
        </div>
        {order.table_number && (
          <span className="rounded-full bg-secondary px-2 py-0.5 text-xs">
            Table {order.table_number}
          </span>
        )}
      </div>
    </motion.div>
  );
};
