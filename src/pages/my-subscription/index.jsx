import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { CreditCard, AlertCircle, Loader2, CheckCircle, Clock, TrendingUp } from 'lucide-react';
import Header from '../../components/ui/Header';
import { useAuth } from '../../context/AuthContext';
import subscriptionService from '../../services/subscriptionService';
import CurrentPlanSection from './components/CurrentPlanSection';
import PaymentHistorySection from './components/PaymentHistorySection';
import SubscriptionControlsSection from './components/SubscriptionControlsSection';
import Icon from '../../components/AppIcon';


/**
 * My Subscription Page
 * User-facing subscription management dashboard
 */
export default function MySubscription() {
  const { user } = useAuth();
  const [currentSubscription, setCurrentSubscription] = useState(null);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [availablePlans, setAvailablePlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (user) {
      loadSubscriptionData();
    }
  }, [user]);

  const loadSubscriptionData = async () => {
    try {
      setLoading(true);
      setError('');

      const [subscription, payments, plans] = await Promise.all([
        subscriptionService?.getUserSubscription(user?.id),
        subscriptionService?.getUserPaymentHistory(user?.id),
        subscriptionService?.getAllPlans()
      ]);

      setCurrentSubscription(subscription);
      setPaymentHistory(payments);
      setAvailablePlans(plans);
    } catch (err) {
      console.error('Error loading subscription data:', err);
      setError(err?.message || 'Failed to load subscription data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubscriptionUpdate = () => {
    loadSubscriptionData();
  };

  const tabs = [
    { id: 'overview', label: 'Current Plan', icon: CheckCircle },
    { id: 'history', label: 'Payment History', icon: Clock },
    { id: 'manage', label: 'Manage Subscription', icon: TrendingUp }
  ];

  if (loading) {
    return (
      <>
        <Helmet>
          <title>My Subscription - J4E Network</title>
          <meta name="description" content="Manage your J4E subscription and billing" />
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
        <title>My Subscription - J4E Network</title>
        <meta name="description" content="Manage your J4E subscription and billing" />
      </Helmet>
      <div className="min-h-screen bg-gray-50">
        <Header />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Page Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <CreditCard className="w-8 h-8 text-blue-600" />
              <h1 className="text-3xl font-bold text-gray-900">My Subscription</h1>
            </div>
            <p className="text-gray-600">
              Manage your subscription plan, view payment history, and update billing settings
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-red-900">Error</p>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="mb-6 border-b border-gray-200">
            <div className="flex gap-4 overflow-x-auto">
              {tabs?.map((tab) => {
                const Icon = tab?.icon;
                return (
                  <button
                    key={tab?.id}
                    onClick={() => setActiveTab(tab?.id)}
                    className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
                      activeTab === tab?.id
                        ? 'border-blue-600 text-blue-600' :'border-transparent text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {tab?.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab Content */}
          <div className="space-y-6">
            {activeTab === 'overview' && (
              <CurrentPlanSection
                subscription={currentSubscription}
                onUpdate={handleSubscriptionUpdate}
              />
            )}

            {activeTab === 'history' && (
              <PaymentHistorySection payments={paymentHistory} />
            )}

            {activeTab === 'manage' && (
              <SubscriptionControlsSection
                subscription={currentSubscription}
                availablePlans={availablePlans}
                onUpdate={handleSubscriptionUpdate}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
}