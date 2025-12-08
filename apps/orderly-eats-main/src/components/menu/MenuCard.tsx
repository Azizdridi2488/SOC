import { motion } from 'framer-motion';
import { Plus, Minus } from 'lucide-react';
import { MenuItem } from '@/lib/api/rest';
import { useCartStore } from '@/stores/cartStore';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface MenuCardProps {
  item: MenuItem;
  index?: number;
}

export const MenuCard = ({ item, index = 0 }: MenuCardProps) => {
  const { items, addItem, removeItem, updateQuantity } = useCartStore();
  const cartItem = items.find((ci) => ci.menuItem.id === item.id);
  const quantity = cartItem?.quantity || 0;

  // FIX: Explicitly check for false. If undefined (missing from API), assume it is available.
  const isSoldOut = item.available === false;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className={cn(
        'group relative overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:border-gold/30 hover:shadow-lg hover:shadow-gold/5',
        isSoldOut && 'opacity-60'
      )}
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {item.image_url ? (
          <img
            src={item.image_url}
            alt={item.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-secondary to-muted">
            <span className="font-display text-4xl text-muted-foreground/30">
              {item.name.charAt(0)}
            </span>
          </div>
        )}
        
        {/* Only show overlay if explicitly sold out */}
        {isSoldOut && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm">
            <span className="rounded-full bg-destructive/20 px-3 py-1 text-sm font-medium text-destructive">
              Sold Out
            </span>
          </div>
        )}

        {/* Price Tag */}
        <div className="absolute right-3 top-3 rounded-full bg-background/90 px-3 py-1 backdrop-blur-sm">
          <span className="font-semibold text-gold">{formatPrice(item.price)}</span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-display text-lg font-semibold text-foreground">
          {item.name}
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
          {item.description}
        </p>

        {/* Actions */}
        <div className="mt-4 flex items-center justify-between">
          {quantity > 0 ? (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => updateQuantity(item.id, quantity - 1)}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="w-8 text-center font-semibold">{quantity}</span>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => addItem(item)}
                disabled={isSoldOut}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <Button
              variant="gold"
              size="sm"
              onClick={() => addItem(item)}
              disabled={isSoldOut}
              className="w-full"
            >
              <Plus className="h-4 w-4" />
              Add to Cart
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
};