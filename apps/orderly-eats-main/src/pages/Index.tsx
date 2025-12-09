import { motion } from 'framer-motion';
import {
  ShoppingBag,
  DollarSign,
  Users,
  TrendingUp,
  ArrowRight,
  Utensils,
  Clock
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
    <div className="min-h-screen p-8 space-y-8">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 to-black p-10 shadow-2xl border border-white/5">
        <div className="absolute top-0 right-0 h-[400px] w-[400px] bg-gold/10 blur-[120px] rounded-full translate-x-1/3 -translate-y-1/3" />
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="font-display text-5xl font-bold leading-tight text-white mb-4">
                Serve Excellence <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold to-orange-400">
                  Every Single Time
                </span>
              </h1>
              <p className="text-lg text-gray-400 mb-8 max-w-md">
                Manage your restaurant's flow with precision. From kitchen to table, we've got you covered.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/menu">
                  <Button size="lg" className="bg-gold text-black hover:bg-gold-light hover:scale-105 transition-all duration-300 font-semibold text-lg px-8 h-14 rounded-xl shadow-lg shadow-gold/20">
                    <Utensils className="mr-2 h-5 w-5" />
                    Browse Menu
                  </Button>
                </Link>
                <Link to="/orders">
                  <Button variant="outline" size="lg" className="border-white/20 text-white hover:bg-white/10 h-14 rounded-xl px-8 text-lg">
                    <Clock className="mr-2 h-5 w-5" />
                    Live Orders
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>

          {/* Hero Visual Element (Abstract or Image) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="hidden lg:block relative"
          >
            <div className="w-64 h-64 rounded-full border-4 border-gold/20 flex items-center justify-center relative">
              <div className="absolute inset-0 rounded-full border border-gold/40 animate-[spin_10s_linear_infinite]" />
              <div className="w-56 h-56 rounded-full bg-gradient-to-br from-gray-800 to-black flex items-center justify-center p-6 shadow-2xl">
                <div className="text-center">
                  <span className="block text-4xl font-display font-bold text-white">12</span>
                  <span className="text-sm text-gold uppercase tracking-widest">Pending</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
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

      {/* Main Content Areas */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2 rounded-3xl border border-white/5 bg-card/50 backdrop-blur-xl p-8 shadow-xl"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-display text-xl font-semibold text-foreground">
              Recent Activity
            </h3>
            <Button variant="ghost" size="sm" className="text-xs text-muted-foreground hover:text-white">View All</Button>
          </div>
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
                className="group flex items-center gap-4 rounded-xl bg-secondary/30 p-4 transition-colors hover:bg-secondary/50 border border-transparent hover:border-gold/10"
              >
                <div className={`h-3 w-3 rounded-full ${activity.type === 'order' ? 'bg-blue-500' : 'bg-gold'} shadow-[0_0_10px_currentColor]`} />
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground group-hover:text-gold transition-colors">{activity.event}</p>
                  <p className="text-xs text-muted-foreground">{activity.time}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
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
