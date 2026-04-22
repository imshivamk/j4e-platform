import React, { useState } from 'react';
import { Check, Crown, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import subscriptionService from '../../../services/subscriptionService';

/**
 * Pricing Card Component
 * Displays individual subscription plan with purchase button
 */
export default function PricingCard({ plan, billingCycle, currentSubscription, isAuthenticated }) {
  const navigate = useNavigate();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  const price = billingCycle === 'monthly' ? plan?.monthlyPrice : plan?.annualPrice;
  const isCurrentPlan = currentSubscription?.plan?.id === plan?.id;
  const isRecommended = plan?.tier === 'professional';

  const handlePurchase = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (plan?.tier === 'free') {
      return;
    }

    try {
      setProcessing(true);
      setError('');

      // Create subscription record
      const subscription = await subscriptionService?.createSubscription({
        planId: plan?.id,
        billingCycle
      });

      // Create payment record
      const payment = await subscriptionService?.createPayment({
        subscriptionId: subscription?.id,
        amount: price,
        currency: 'INR',
        paymentStatus: 'pending'
      });

      // Load Razorpay script
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.body?.appendChild(script);

      script.onload = () => {
        const options = {
          key: import.meta.env?.VITE_RAZORPAY_KEY_ID || 'rzp_test_key',
          amount: price * 100, // Convert to paise
          currency: 'INR',
          name: 'J4E Network',
          description: `${plan?.name} - ${billingCycle} subscription`,
          image: '/favicon.ico',
          handler: async function (response) {
            try {
              // Update payment with Razorpay details
              await subscriptionService?.updatePaymentStatus(payment?.id, {
                paymentStatus: 'completed',
                razorpayPaymentId: response?.razorpay_payment_id,
                razorpaySignature: response?.razorpay_signature,
                paidAt: new Date()?.toISOString()
              });

              // Update subscription status
              await subscriptionService?.updateSubscriptionStatus(subscription?.id, 'active');

              // Redirect to success page or dashboard
              alert('Payment successful! Your subscription is now active.');
              window.location?.reload();
            } catch (err) {
              console.error('Payment verification error:', err);
              setError('Payment completed but verification failed. Please contact support.');
            }
          },
          prefill: {
            name: '',
            email: '',
            contact: ''
          },
          theme: {
            color: '#2563eb'
          },
          modal: {
            ondismiss: function() {
              setProcessing(false);
            }
          }
        };

        const razorpay = new window.Razorpay(options);
        razorpay?.open();
      };

      script.onerror = () => {
        setError('Failed to load payment gateway. Please try again.');
        setProcessing(false);
      };
    } catch (err) {
      console.error('Purchase error:', err);
      setError(err?.message || 'Failed to initiate purchase');
      setProcessing(false);
    }
  };

  return (
    <div
      className={`relative bg-white rounded-lg shadow-md overflow-hidden transition-transform hover:scale-105 ${
        isRecommended ? 'ring-2 ring-blue-600' : ''
      }`}
    >
      {/* Recommended Badge */}
      {isRecommended && (
        <div className="absolute top-0 right-0 bg-blue-600 text-white px-3 py-1 text-xs font-semibold rounded-bl-lg">
          RECOMMENDED
        </div>
      )}
      <div className="p-6">
        {/* Plan Name */}
        <div className="flex items-center gap-2 mb-2">
          {plan?.tier !== 'free' && <Crown className="w-5 h-5 text-blue-600" />}
          <h3 className="text-xl font-bold text-gray-900">{plan?.name}</h3>
        </div>

        {/* Description */}
        <p className="text-sm text-gray-600 mb-4">{plan?.description}</p>

        {/* Price */}
        <div className="mb-6">
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold text-gray-900">₹{price}</span>
            <span className="text-gray-600">/{billingCycle === 'monthly' ? 'mo' : 'yr'}</span>
          </div>
          {billingCycle === 'annual' && price > 0 && (
            <p className="text-xs text-green-600 mt-1">
              Save ₹{(plan?.monthlyPrice * 12 - plan?.annualPrice)?.toFixed(0)} per year
            </p>
          )}
        </div>

        {/* Features */}
        <ul className="space-y-3 mb-6">
          {plan?.features?.map((feature, index) => (
            <li key={index} className="flex items-start gap-2 text-sm">
              <Check className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
              <span className="text-gray-700">{feature}</span>
            </li>
          ))}
        </ul>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700">
            {error}
          </div>
        )}

        {/* Purchase Button */}
        <button
          onClick={handlePurchase}
          disabled={processing || isCurrentPlan || plan?.tier === 'free'}
          className={`w-full py-3 px-4 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${
            isCurrentPlan
              ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
              : plan?.tier === 'free' ?'bg-gray-100 text-gray-700 cursor-default'
              : isRecommended
              ? 'bg-blue-600 text-white hover:bg-blue-700' :'bg-gray-900 text-white hover:bg-gray-800'
          }`}
        >
          {processing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Processing...
            </>
          ) : isCurrentPlan ? (
            'Current Plan'
          ) : plan?.tier === 'free' ? (
            'Free Forever'
          ) : (
            'Upgrade Now'
          )}
        </button>
      </div>
    </div>
  );
}