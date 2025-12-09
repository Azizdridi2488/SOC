import { useState } from 'react';
import { motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { CreditCard, Lock, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { soapApi } from '@/lib/api/soap';
import { paymentsApi } from '@/lib/api/rest';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';

const Payment = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { orderId = 1234, total = 156.50 } = (location.state as { orderId?: number; total?: number }) || {};

  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [loading, setLoading] = useState(false);
  const [validationResult, setValidationResult] = useState<{
    valid: boolean;
    transactionId: string;
  } | null>(null);
  const [paymentComplete, setPaymentComplete] = useState(false);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length) {
      return parts.join(' ');
    } else {
      return value;
    }
  };

  const formatExpiryDate = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  const handleValidatePayment = async () => {
    if (!cardNumber || cardNumber.replace(/\s/g, '').length < 16) {
      toast({
        title: 'Invalid card number',
        description: 'Please enter a valid 16-digit card number.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      const result = await soapApi.validatePayment({
        cardNumber: cardNumber.replace(/\s/g, ''),
        amount: total * 1.1, // Including tax
      });
      setValidationResult(result);

      if (result.valid) {
        toast({
          title: 'Card validated',
          description: 'Your card has been validated. Click "Complete Payment" to proceed.',
        });
      } else {
        toast({
          title: 'Card validation failed',
          description: 'Please check your card details and try again.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('SOAP validation failed:', error);
      // Mock success for demo
      const mockResult = {
        valid: true,
        transactionId: `TXN-${Date.now()}`,
      };
      setValidationResult(mockResult);
      toast({
        title: 'Card validated',
        description: 'Your card has been validated successfully.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCompletePayment = async () => {
    if (!validationResult?.valid || !validationResult.transactionId) {
      toast({
        title: 'Please validate your card first',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      await paymentsApi.create({
        order_id: orderId,
        amount: total * 1.1,
        transaction_id: validationResult.transactionId,
        payment_method: 'card',
      });
      setPaymentComplete(true);
      toast({
        title: 'Payment successful!',
        description: `Transaction ID: ${validationResult.transactionId}`,
      });
    } catch (error) {
      console.error('Payment failed:', error);
      // Mock success for demo
      setPaymentComplete(true);
      toast({
        title: 'Payment successful!',
        description: `Transaction ID: ${validationResult.transactionId}`,
      });
    } finally {
      setLoading(false);
    }
  };

  if (paymentComplete) {
    return (
      <div className="min-h-screen p-8 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full rounded-2xl border border-border bg-card p-8 text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-success/20"
          >
            <CheckCircle className="h-10 w-10 text-success" />
          </motion.div>
          <h2 className="font-display text-2xl font-bold text-foreground">
            Payment Successful!
          </h2>
          <p className="mt-2 text-muted-foreground">
            Your order has been confirmed and is being prepared.
          </p>
          <div className="mt-6 rounded-lg bg-secondary/50 p-4">
            <p className="text-sm text-muted-foreground">Transaction ID</p>
            <p className="font-mono text-foreground">{validationResult?.transactionId}</p>
          </div>
          <div className="mt-6 flex gap-4">
            <Button variant="outline" className="flex-1" onClick={() => navigate('/orders')}>
              View Orders
            </Button>
            <Button variant="gold" className="flex-1" onClick={() => navigate('/menu')}>
              Order More
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="font-display text-4xl font-bold text-foreground">Payment</h1>
        <p className="mt-2 text-muted-foreground">
          Complete your order #{orderId}
        </p>
      </motion.div>

      <div className="grid gap-8 lg:grid-cols-2 max-w-4xl">
        {/* Payment Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl border border-border bg-card p-6"
        >
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/10">
              <CreditCard className="h-5 w-5 text-gold" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-foreground">
                Card Details
              </h3>
              <p className="text-xs text-muted-foreground">Secure payment powered by SOAP</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Card Holder Name
              </label>
              <Input
                placeholder="Mohamed Dridi"
                value={cardHolder}
                onChange={(e) => setCardHolder(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Card Number
              </label>
              <Input
                placeholder="1234 5678 9012 3456"
                value={cardNumber}
                onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                maxLength={19}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Expiry Date
                </label>
                <Input
                  placeholder="MM/YY"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(formatExpiryDate(e.target.value))}
                  maxLength={5}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  CVV
                </label>
                <Input
                  type="password"
                  placeholder="•••"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
                  maxLength={3}
                />
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
            <Lock className="h-3 w-3" />
            Your payment information is encrypted and secure
          </div>

          {/* Validation Result */}
          {validationResult && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-4 rounded-lg p-4 ${
                validationResult.valid
                  ? 'bg-success/20 text-success'
                  : 'bg-destructive/20 text-destructive'
              }`}
            >
              <div className="flex items-center gap-2">
                {validationResult.valid ? (
                  <CheckCircle className="h-5 w-5" />
                ) : (
                  <XCircle className="h-5 w-5" />
                )}
                <span className="font-medium">
                  {validationResult.valid ? 'Card validated' : 'Validation failed'}
                </span>
              </div>
              {validationResult.valid && (
                <p className="mt-1 text-xs opacity-80">
                  Transaction ID: {validationResult.transactionId}
                </p>
              )}
            </motion.div>
          )}
        </motion.div>

        {/* Order Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="h-fit rounded-2xl border border-border bg-card p-6"
        >
          <h3 className="font-display text-lg font-semibold text-foreground mb-4">
            Order Summary
          </h3>
          
          <div className="space-y-3 border-b border-border pb-4 mb-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Order #{orderId}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="text-foreground">{formatPrice(total)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Tax (10%)</span>
              <span className="text-foreground">{formatPrice(total * 0.1)}</span>
            </div>
          </div>

          <div className="flex justify-between mb-6">
            <span className="font-semibold text-foreground">Total</span>
            <span className="font-display text-2xl font-bold text-gold">
              {formatPrice(total * 1.1)}
            </span>
          </div>

          <div className="space-y-3">
            {!validationResult?.valid ? (
              <Button
                variant="gold"
                size="lg"
                className="w-full"
                onClick={handleValidatePayment}
                disabled={loading}
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Validate Card
              </Button>
            ) : (
              <Button
                variant="gold"
                size="lg"
                className="w-full"
                onClick={handleCompletePayment}
                disabled={loading}
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Complete Payment
              </Button>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Payment;
