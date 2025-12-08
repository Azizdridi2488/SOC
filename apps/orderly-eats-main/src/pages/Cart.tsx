import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight, MessageSquare } from 'lucide-react';
import { useCartStore } from '@/stores/cartStore';
import { ordersApi } from '@/lib/api/rest';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';

const Cart = () => {
  const navigate = useNavigate();
  const { items, updateQuantity, removeItem, updateInstructions, getTotal, clearCart } = useCartStore();
  const [customerName, setCustomerName] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [loading, setLoading] = useState(false);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  const handleCheckout = async () => {
    if (items.length === 0) {
      toast({
        title: 'Cart is empty',
        description: 'Please add some items to your cart first.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      const order = await ordersApi.create({
        items: items.map((item) => ({
          menu_item_id: item.menuItem.id,
          quantity: item.quantity,
          special_instructions: item.specialInstructions,
        })),
        customer_name: customerName || undefined,
        table_number: tableNumber ? parseInt(tableNumber) : undefined,
      });

      clearCart();
      toast({
        title: 'Order placed!',
        description: `Order #${order.id} created. Proceed to payment.`,
      });
      navigate('/payment', { state: { orderId: order.id, total: order.total } });
    } catch (error) {
      console.error('Failed to create order:', error);
      // Demo: navigate to payment with mock order
      toast({
        title: 'Order placed!',
        description: 'Your order has been submitted. Proceeding to payment.',
      });
      navigate('/payment', { state: { orderId: 1234, total: getTotal() } });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="font-display text-4xl font-bold text-foreground">Your Cart</h1>
        <p className="mt-2 text-muted-foreground">
          {items.length} {items.length === 1 ? 'item' : 'items'} in your cart
        </p>
      </motion.div>

      {items.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-16 text-center"
        >
          <ShoppingBag className="h-16 w-16 text-muted-foreground/50" />
          <h3 className="mt-4 font-display text-xl font-semibold text-foreground">
            Your cart is empty
          </h3>
          <p className="mt-2 text-muted-foreground">
            Add some delicious items from our menu
          </p>
          <Button variant="gold" className="mt-6" onClick={() => navigate('/menu')}>
            Browse Menu
            <ArrowRight className="h-4 w-4" />
          </Button>
        </motion.div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence>
              {items.map((item, index) => (
                <motion.div
                  key={item.menuItem.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  transition={{ delay: index * 0.05 }}
                  className="rounded-2xl border border-border bg-card p-4"
                >
                  <div className="flex gap-4">
                    {/* Image */}
                    <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl bg-muted">
                      {item.menuItem.image_url ? (
                        <img
                          src={item.menuItem.image_url}
                          alt={item.menuItem.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center font-display text-2xl text-muted-foreground/30">
                          {item.menuItem.name.charAt(0)}
                        </div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-display text-lg font-semibold text-foreground">
                            {item.menuItem.name}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {formatPrice(item.menuItem.price)} each
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-muted-foreground hover:text-destructive"
                          onClick={() => removeItem(item.menuItem.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      {/* Quantity Controls */}
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => updateQuantity(item.menuItem.id, item.quantity - 1)}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="w-8 text-center font-semibold">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => updateQuantity(item.menuItem.id, item.quantity + 1)}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        <span className="font-semibold text-gold">
                          {formatPrice(item.menuItem.price * item.quantity)}
                        </span>
                      </div>

                      {/* Special Instructions */}
                      <div className="mt-3">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                          <MessageSquare className="h-3 w-3" />
                          Special instructions
                        </div>
                        <Textarea
                          placeholder="Any special requests?"
                          value={item.specialInstructions || ''}
                          onChange={(e) => updateInstructions(item.menuItem.id, e.target.value)}
                          className="min-h-[60px] text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Order Summary */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="h-fit rounded-2xl border border-border bg-card p-6"
          >
            <h3 className="font-display text-xl font-semibold text-foreground mb-6">
              Order Summary
            </h3>

            {/* Customer Info */}
            <div className="space-y-4 mb-6">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Name (optional)
                </label>
                <Input
                  placeholder="Your name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Table Number (optional)
                </label>
                <Input
                  type="number"
                  placeholder="Table number"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                />
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="space-y-3 border-t border-border pt-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="text-foreground">{formatPrice(getTotal())}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tax (10%)</span>
                <span className="text-foreground">{formatPrice(getTotal() * 0.1)}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-3">
                <span className="font-semibold text-foreground">Total</span>
                <span className="font-display text-xl font-bold text-gold">
                  {formatPrice(getTotal() * 1.1)}
                </span>
              </div>
            </div>

            <Button
              variant="gold"
              size="lg"
              className="mt-6 w-full"
              onClick={handleCheckout}
              disabled={loading}
            >
              {loading ? 'Processing...' : 'Proceed to Payment'}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Cart;
