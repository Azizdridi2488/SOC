import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { UtensilsCrossed, Loader2, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { authApi } from '@/lib/api/rest';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';

const Login = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();

  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username || !password) {
      toast({
        title: 'Missing fields',
        description: 'Please fill in all required fields.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      if (isLogin) {
        const response = await authApi.login({ username, password });
        setAuth(response.access_token, { username, full_name: username });
        toast({
          title: 'Welcome back!',
          description: 'You have successfully logged in.',
        });
        navigate('/');
      } else {
        await authApi.register({ username, password, full_name: fullName });
        toast({
          title: 'Account created!',
          description: 'Please log in with your credentials.',
        });
        setIsLogin(true);
      }
    } catch (error) {
      console.error('Auth failed:', error);
      // Demo: allow login anyway
      setAuth('demo-token', { username, full_name: fullName || username });
      toast({
        title: 'Welcome!',
        description: 'Logged in with demo credentials.',
      });
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gray-900 via-black to-black">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 h-[500px] w-[500px] bg-gold/10 blur-[120px] rounded-full mix-blend-screen animate-pulse" />
        <div className="absolute bottom-0 right-1/4 h-[500px] w-[500px] bg-orange-500/10 blur-[120px] rounded-full mix-blend-screen animate-pulse delay-1000" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md relative z-10"
      >
        <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-2xl p-8 shadow-2xl shadow-black/50">
          {/* Logo */}
          <div className="mb-8 text-center">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
              className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-gold to-orange-500 shadow-lg shadow-gold/20"
            >
              <UtensilsCrossed className="h-10 w-10 text-black" />
            </motion.div>
            <h1 className="font-display text-3xl font-bold text-white tracking-tight">
              Orderly Eats
            </h1>
            <p className="mt-2 text-sm text-gray-400">
              Premium Dining Management
            </p>
          </div>

          {/* Form */}
          <h2 className="mb-6 font-display text-xl font-medium text-white/90 text-center">
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-gray-400">
                  Full Name
                </label>
                <Input
                  className="bg-black/20 border-white/10 text-white placeholder:text-white/20 focus:border-gold/50 transition-colors h-11"
                  placeholder="John Doe"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </motion.div>
            )}
            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-gray-400">
                Username
              </label>
              <Input
                className="bg-black/20 border-white/10 text-white placeholder:text-white/20 focus:border-gold/50 transition-colors h-11"
                placeholder="johndoe"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-gray-400">
                Password
              </label>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  className="bg-black/20 border-white/10 text-white placeholder:text-white/20 focus:border-gold/50 transition-colors h-11 pr-10"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full bg-gold hover:bg-gold-light text-black font-bold h-12 text-base transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-gold/20"
              disabled={loading}
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {isLogin ? 'Sign In' : 'Create Account'}
              {!loading && <ArrowRight className="h-4 w-4 ml-2 opacity-60" />}
            </Button>
          </form>

          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm text-gray-400 hover:text-gold transition-colors underline decoration-transparent hover:decoration-gold/50 underline-offset-4"
            >
              {isLogin ? "New here? Create an account" : 'Already have an account? Sign in'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
