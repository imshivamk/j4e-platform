import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Check, Zap, AlertCircle, Loader2 } from 'lucide-react';
import Header from '../../components/ui/Header';
import { useAuth } from '../../context/AuthContext';
import subscriptionService from '../../services/subscriptionService';
import PricingCard from './components/PricingCard';

/**
 * J4E Pro Packages Page
 * Displays subscription plans with Razorpay payment integration
 */
export default function J4EProPackages() {
  const { user } = useAuth();
  const [plans, setPlans] = useState([]);
  const [currentSubscription, setCurrentSubscription] = useState(null);
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadPlansAndSubscription();
  }, [user]);

  const loadPlansAndSubscription = async () => {
    try {
      setLoading(true);
      setError('');
      
      const plansData = await subscriptionService?.getActivePlans();
      setPlans(plansData);

      if (user) {
        const subscription = await subscriptionService?.getUserSubscription(user?.id);
        setCurrentSubscription(subscription);
      }
    } catch (err) {
      console.error('Error loading plans:', err);
      setError(err?.message || 'Failed to load subscription plans');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <Helmet>
          <title>J4E Pro Packages - Upgrade Your Networking</title>
          <meta name="description" content="Choose the perfect J4E Pro package for your business networking needs" />
        </Helmet>
        <div className="min-h-screen bg-gray-50">
          <Header />
          <div className="flex items-center justify-center min-h-[60vh]">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>J4E Pro Packages - Upgrade Your Networking</title>
        <meta name="description" content="Choose the perfect J4E Pro package for your business networking needs" />
      </Helmet>
      <div className="min-h-screen bg-gray-50">
        <Header />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Header Section */}
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Zap className="w-8 h-8 text-blue-600" />
              <h1 className="text-4xl font-bold text-gray-900">J4E Pro Packages</h1>
            </div>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Unlock premium features and take your networking to the next level
            </p>
          </div>

          {/* Current Subscription Alert */}
          {currentSubscription && (
            <div className="mb-8 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-start gap-3 max-w-4xl mx-auto">
              <Check className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-blue-900">
                  You are currently on the <span className="font-bold">{currentSubscription?.plan?.name}</span> plan
                </p>
                <p className="text-sm text-blue-700 mt-1">
                  Billing cycle: {currentSubscription?.billingCycle} | Status: {currentSubscription?.status}
                </p>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3 max-w-4xl mx-auto">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-red-900">Error loading plans</p>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          )}

          {/* Billing Cycle Toggle */}
          <div className="flex justify-center mb-12">
            <div className="inline-flex bg-white rounded-lg p-1 shadow-sm border border-gray-200">
              <button
                onClick={() => setBillingCycle('monthly')}
                className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
                  billingCycle === 'monthly' ?'bg-blue-600 text-white' :'text-gray-700 hover:text-gray-900'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBillingCycle('annual')}
                className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
                  billingCycle === 'annual' ?'bg-blue-600 text-white' :'text-gray-700 hover:text-gray-900'
                }`}
              >
                Annual
                <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full">
                  Save 17%
                </span>
              </button>
            </div>
          </div>

          {/* Pricing Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {plans?.map((plan) => (
              <PricingCard
                key={plan?.id}
                plan={plan}
                billingCycle={billingCycle}
                currentSubscription={currentSubscription}
                isAuthenticated={!!user}
              />
            ))}
          </div>

          {/* FAQ Section */}
          <div className="max-w-4xl mx-auto mt-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Frequently Asked Questions</h2>
            <div className="space-y-4">
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-2">Can I upgrade or downgrade my plan?</h3>
                <p className="text-gray-600 text-sm">
                  Yes, you can upgrade or downgrade your plan at any time. Changes will be reflected in your next billing cycle.
                </p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-2">What payment methods do you accept?</h3>
                <p className="text-gray-600 text-sm">
                  We accept all major credit/debit cards, UPI, net banking, and digital wallets through Razorpay secure payment gateway.
                </p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-2">Is there a refund policy?</h3>
                <p className="text-gray-600 text-sm">
                  We offer a 7-day money-back guarantee for all paid plans. Contact support for refund requests.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}