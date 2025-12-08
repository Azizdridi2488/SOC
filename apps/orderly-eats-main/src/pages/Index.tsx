import { motion } from 'framer-motion';
import {
  ShoppingBag,
  DollarSign,
  Users,
  TrendingUp,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { TopSellingWidget } from '@/components/dashboard/TopSellingWidget';
import { Button } from '@/components/ui/button';

const Dashboard = () => {
  const stats = [
    {
      title: 'Total Orders',
      value: '1,284',
      change: '+12.5% from last week',
      changeType: 'positive' as const,
      icon: ShoppingBag,
    },
    {
      title: 'Revenue',
      value: '$48,294',
      change: '+8.2% from last week',
      changeType: 'positive' as const,
      icon: DollarSign,
    },
    {
      title: 'Active Customers',
      value: '342',
      change: '+24 new today',
      changeType: 'positive' as const,
      icon: Users,
    },
    {
      title: 'Avg. Order Value',
      value: '$37.62',
      change: '-2.4% from last week',
      changeType: 'negative' as const,
      icon: TrendingUp,
    },
  ];

  return (
    <div className="min-h-screen p-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="font-display text-4xl font-bold text-foreground">
          Welcome back
        </h1>
        <p className="mt-2 text-muted-foreground">
          Here's what's happening at your restaurant today
        </p>
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-8 flex flex-wrap gap-4"
      >
        <Link to="/menu">
          <Button variant="gold" size="lg">
            Browse Menu
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
        <Link to="/orders">
          <Button variant="outline" size="lg">
            View Orders
          </Button>
        </Link>
      </motion.div>

      {/* Stats Grid */}
      <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => (
          <StatsCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            change={stat.change}
            changeType={stat.changeType}
            icon={stat.icon}
            index={index}
          />
        ))}
      </div>

      {/* Main Content */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2 rounded-2xl border border-border bg-card p-6"
        >
          <h3 className="font-display text-lg font-semibold text-foreground mb-4">
            Recent Activity
          </h3>
          <div className="space-y-4">
            {[
              { time: '2 mins ago', event: 'New order #1284 received', type: 'order' },
              { time: '5 mins ago', event: 'Order #1283 marked as ready', type: 'ready' },
              { time: '12 mins ago', event: 'Payment received for order #1282', type: 'payment' },
              { time: '15 mins ago', event: 'New customer registration', type: 'user' },
              { time: '23 mins ago', event: 'Order #1281 completed', type: 'complete' },
            ].map((activity, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + index * 0.05 }}
                className="flex items-center gap-4 rounded-lg bg-secondary/30 p-3"
              >
                <div className="h-2 w-2 rounded-full bg-gold" />
                <div className="flex-1">
                  <p className="text-sm text-foreground">{activity.event}</p>
                  <p className="text-xs text-muted-foreground">{activity.time}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Top Selling */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <TopSellingWidget />
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
