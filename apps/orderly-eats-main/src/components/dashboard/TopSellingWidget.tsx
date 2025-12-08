import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Flame } from 'lucide-react';
import { graphqlApi, TopSellingItem } from '@/lib/api/graphql';

export const TopSellingWidget = () => {
  const [items, setItems] = useState<TopSellingItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTopSelling = async () => {
      try {
        const data = await graphqlApi.getTopSellingItems(5);
        setItems(data);
      } catch (error) {
        console.error('Failed to fetch top selling items:', error);
        // Mock data for demo
        setItems([
          { id: 1, name: 'Wagyu Ribeye', description: 'Premium beef', price: 89, salesCount: 245, imageUrl: '' },
          { id: 2, name: 'Truffle Risotto', description: 'Italian classic', price: 42, salesCount: 198, imageUrl: '' },
          { id: 3, name: 'Lobster Tail', description: 'Fresh caught', price: 68, salesCount: 167, imageUrl: '' },
          { id: 4, name: 'Caesar Salad', description: 'House made', price: 18, salesCount: 156, imageUrl: '' },
          { id: 5, name: 'Crème Brûlée', description: 'Classic dessert', price: 14, salesCount: 134, imageUrl: '' },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchTopSelling();
  }, []);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/10">
            <TrendingUp className="h-5 w-5 text-gold" />
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold text-foreground">
              Top Selling
            </h3>
            <p className="text-xs text-muted-foreground">Best performers this week</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="animate-shimmer h-16 rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center gap-3 rounded-lg bg-secondary/30 p-3 transition-colors hover:bg-secondary/50"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gold/10 text-sm font-bold text-gold">
                {index + 1}
              </div>
              <div className="flex-1 min-w-0">
                <p className="truncate font-medium text-foreground">{item.name}</p>
                <p className="text-xs text-muted-foreground">
                  {item.salesCount} sold
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-gold">{formatPrice(item.price)}</p>
                {index === 0 && <Flame className="ml-auto h-4 w-4 text-orange-500" />}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};
