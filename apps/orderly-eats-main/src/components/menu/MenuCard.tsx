import { motion } from 'framer-motion';
import { Plus, Minus, Star, Flame } from 'lucide-react';
import { MenuItem } from '@/lib/api/rest';
import { useCartStore } from '@/stores/cartStore';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface MenuCardProps {
  item: MenuItem;
  index?: number;
}

export const MenuCard = ({ item, index = 0 }: MenuCardProps) => {
  const { items, addItem, removeItem, updateQuantity } = useCartStore();
  const cartItem = items.find((ci) => ci.menuItem.id === item.id);
  const quantity = cartItem?.quantity || 0;

  const isSoldOut = item.available === false;
  // Mock logic for badges based on ID/Price for demo purposes
  const ispopular = item.price > 12 && item.price < 20;
  const isNew = item.id > 15;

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
      whileHover={{ y: -5 }}
      className={cn(
        'group relative overflow-hidden rounded-2xl border border-border bg-card/50 backdrop-blur-sm transition-all duration-300 hover:border-gold/50 hover:shadow-2xl hover:shadow-gold/10',
        isSoldOut && 'opacity-60 grayscale'
      )}
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <img
          src={item.image_url || 'https://via.placeholder.com/400x300?text=Dish'}
          alt={item.name}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-40" />

        {/* Badges */}
        <div className="absolute left-3 top-3 flex gap-2">
          {ispopular && (
            <Badge variant="secondary" className="bg-gold text-black border-none gap-1 font-semibold shadow-lg shadow-gold/20">
              <Star className="h-3 w-3 fill-current" /> Popular
            </Badge>
          )}
          {isNew && (
            <Badge variant="secondary" className="bg-blue-500 text-white border-none gap-1 font-semibold shadow-lg shadow-blue-500/20">
              <Flame className="h-3 w-3 fill-current" /> New
            </Badge>
          )}
        </div>

        {/* Sold Out Overlay */}
        {isSoldOut && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-[2px]">
            <span className="rounded-full border border-destructive/50 bg-destructive/20 px-4 py-1.5 text-sm font-bold text-destructive uppercase tracking-wide backdrop-blur-md">
              Sold Out
            </span>
          </div>
        )}

        {/* Price Tag */}
        <div className="absolute right-3 bottom-3 rounded-xl bg-black/70 px-3 py-1.5 backdrop-blur-md border border-white/10 shadow-xl">
          <span className="font-display font-semibold text-gold text-lg">{formatPrice(item.price)}</span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="mb-4">
          <h3 className="font-display text-xl font-bold text-foreground group-hover:text-gold transition-colors">
            {item.name}
          </h3>
          <p className="mt-2 line-clamp-2 text-sm text-muted-foreground leading-relaxed">
            {item.description}
          </p>
        </div>

        {/* Actions */}
        <div className="mt-auto">
          {quantity > 0 ? (
            <div className="flex items-center justify-between rounded-lg bg-secondary/50 p-1 border border-border">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 hover:text-destructive hover:bg-destructive/10"
                onClick={() => updateQuantity(item.id, quantity - 1)}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="min-w-[2rem] text-center font-bold">{quantity}</span>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 hover:text-gold hover:bg-gold/10"
                onClick={() => addItem(item)}
                disabled={isSoldOut}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <Button
              variant="default"
              size="default"
              onClick={() => addItem(item)}
              disabled={isSoldOut}
              className="w-full bg-secondary hover:bg-gold hover:text-black transition-all duration-300 font-semibold group-hover:bg-gold group-hover:text-black"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add to Cart
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
};