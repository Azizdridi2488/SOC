import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { ClipboardList, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { Order, ordersApi } from '@/lib/api/rest';
import { useOrderStatusWs } from '@/hooks/useOrderStatusWs';
import { useGrpcOrderStream } from '@/hooks/useGrpcOrderStream';
import { OrderCard } from '@/components/orders/OrderCard';
import { StatusBadge } from '@/components/orders/StatusBadge';
import { Button } from '@/components/ui/button';

const OrdersList = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await ordersApi.getAll(20);
        setOrders(data);
      } catch (error) {
        console.error('Failed to fetch orders:', error);
        // Mock orders for demo fallback
        setOrders([
          { id: 1, items: [], status: 'preparing', total: 156.50, created_at: new Date().toISOString(), customer_name: 'John D.', table_number: 5 },
          { id: 2, items: [], status: 'ready', total: 89.00, created_at: new Date(Date.now() - 300000).toISOString(), customer_name: 'Sarah M.' },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  return (
    <div className="min-h-screen p-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 flex items-center justify-between"
      >
        <div>
          <h1 className="font-display text-4xl font-bold text-foreground">Orders</h1>
          <p className="mt-2 text-muted-foreground">Track and manage your orders</p>
        </div>
        <Button variant="outline" onClick={() => window.location.reload()}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </motion.div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="animate-shimmer h-24 rounded-xl" />
          ))}
        </div>
      ) : orders.length > 0 ? (
        <div className="space-y-4">
          {orders.map((order, index) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <OrderCard order={order} onClick={() => navigate(`/orders/${order.id}`)} />
            </motion.div>
          ))}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-16 text-center"
        >
          <ClipboardList className="h-16 w-16 text-muted-foreground/50" />
          <h3 className="mt-4 font-display text-xl font-semibold text-foreground">
            No orders yet
          </h3>
          <p className="mt-2 text-muted-foreground">
            Your order history will appear here
          </p>
        </motion.div>
      )}
    </div>
  );
};

const OrderDetail = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  const { status: wsStatus, isConnected } = useOrderStatusWs(orderId ? parseInt(orderId) : null);
  const { status: grpcStatus, isStreaming } = useGrpcOrderStream(orderId ? parseInt(orderId) : null);

  useEffect(() => {
    const fetchOrder = async () => {
      if (!orderId) return;
      try {
        const data = await ordersApi.getById(parseInt(orderId));
        setOrder(data);
      } catch (error) {
        // Mock data for demo
        setOrder({
          id: parseInt(orderId),
          items: [
            { menu_item_id: 1, quantity: 2 },
            { menu_item_id: 3, quantity: 1 },
          ],
          status: 'preparing',
          total: 246.00,
          created_at: new Date().toISOString(),
          customer_name: 'Demo Customer',
          table_number: 5,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  // Update order status from WebSocket or gRPC
  useEffect(() => {
    if (wsStatus && order) {
      setOrder((prev) => prev ? { ...prev, status: wsStatus.status } : prev);
    }
  }, [wsStatus]);

  useEffect(() => {
    if (grpcStatus && order) {
      setOrder((prev) => prev ? { ...prev, status: grpcStatus.status } : prev);
    }
  }, [grpcStatus]);

  if (loading) {
    return (
      <div className="min-h-screen p-8">
        <div className="animate-shimmer h-64 rounded-2xl" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen p-8 flex items-center justify-center">
        <p className="text-muted-foreground">Order not found</p>
      </div>
    );
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  const statusSteps = ['received', 'preparing', 'cooking', 'plating', 'ready'];
  const currentStep = statusSteps.indexOf(order.status.toLowerCase());

  const canPay = ['delivered', 'paid', 'ready'].includes(order.status.toLowerCase());

  const handleGoToPayment = () => {
    navigate('/payment', {
      state: {
        orderId: order.id,
        total: order.total,
        name: order.customer_name,
      },
    });
  };

  return (
    <div className="min-h-screen p-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <Button variant="ghost" onClick={() => navigate('/orders')} className="mb-4">
          ← Back to Orders
        </Button>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-4xl font-bold text-foreground">
              Order #{order.id}
            </h1>
            <p className="mt-2 text-muted-foreground">
              {order.customer_name && `${order.customer_name} • `}
              {order.table_number && `Table ${order.table_number}`}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm">
              {isConnected ? (
                <><Wifi className="h-4 w-4 text-success" /> Live</>
              ) : (
                <><WifiOff className="h-4 w-4 text-muted-foreground" /> Offline</>
              )}
            </div>
            <StatusBadge status={order.status} className="text-base px-4 py-1" />
                {canPay && (
              <Button variant="gold" size="sm" onClick={handleGoToPayment}>
                Pay ${'{'}order.total.toFixed(2){'}'}
              </Button>
            )}
          </div>
        </div>
      </motion.div>

      {/* Status Timeline */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-8 rounded-2xl border border-border bg-card p-6"
      >
        <h3 className="font-display text-lg font-semibold text-foreground mb-6">
          Order Progress
        </h3>
        <div className="relative flex justify-between">
          {/* Progress Line */}
          <div className="absolute top-4 left-0 right-0 h-1 bg-muted">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(currentStep / (statusSteps.length - 1)) * 100}%` }}
              transition={{ duration: 0.5 }}
              className="h-full bg-gold rounded-full"
            />
          </div>

          {statusSteps.map((step, index) => (
            <div key={step} className="relative flex flex-col items-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className={`z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 ${
                  index <= currentStep
                    ? 'border-gold bg-gold text-primary-foreground'
                    : 'border-muted bg-background text-muted-foreground'
                }`}
              >
                {index < currentStep ? '✓' : index + 1}
              </motion.div>
              <span className={`mt-2 text-xs font-medium capitalize ${
                index <= currentStep ? 'text-gold' : 'text-muted-foreground'
              }`}>
                {step}
              </span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Order Details */}
      <div className="grid gap-6 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-2xl border border-border bg-card p-6"
        >
          <h3 className="font-display text-lg font-semibold text-foreground mb-4">
            Order Details
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Order ID</span>
              <span className="font-medium text-foreground">#{order.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Items</span>
              <span className="font-medium text-foreground">{order.items.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total</span>
              <span className="font-semibold text-gold">{formatPrice(order.total)}</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="rounded-2xl border border-border bg-card p-6"
        >
          <h3 className="font-display text-lg font-semibold text-foreground mb-4">
            Live Updates
          </h3>
          <div className="space-y-3">
            {wsStatus && (
              <div className="rounded-lg bg-secondary/50 p-3">
                <p className="text-sm font-medium text-foreground">WebSocket Update</p>
                <p className="text-xs text-muted-foreground">
                  Status: {wsStatus.status} • {new Date(wsStatus.timestamp).toLocaleTimeString()}
                </p>
              </div>
            )}
            {grpcStatus && (
              <div className="rounded-lg bg-secondary/50 p-3">
                <p className="text-sm font-medium text-foreground">Kitchen Update (gRPC)</p>
                <p className="text-xs text-muted-foreground">
                  Status: {grpcStatus.status} • {new Date(grpcStatus.timestamp).toLocaleTimeString()}
                </p>
              </div>
            )}
            {!wsStatus && !grpcStatus && (
              <p className="text-sm text-muted-foreground">Waiting for updates...</p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

const Orders = () => {
  const { orderId } = useParams<{ orderId: string }>();
  return orderId ? <OrderDetail /> : <OrdersList />;
};

export default Orders;
