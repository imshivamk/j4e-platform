import React, { useState } from 'react';
import { XCircle, AlertTriangle, Crown, Loader2, Check } from 'lucide-react';
import subscriptionService from '../../../services/subscriptionService';
import { useNavigate } from 'react-router-dom';

/**
 * Subscription Controls Section Component
 * Handles plan upgrades, downgrades, and cancellation
 */
export default function SubscriptionControlsSection({ subscription, availablePlans, onUpdate }) {
  const navigate = useNavigate();
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [selectedBillingCycle, setSelectedBillingCycle] = useState('monthly');

  const currentTierOrder = { free: 0, basic: 1, professional: 2, enterprise: 3 };
  const currentTier = subscription?.plan?.tier || 'free';

  const handleUpgrade = (plan) => {
    // Redirect to J4E Pro Packages page for upgrade
    navigate('/j4e-pro-packages');
  };

  const handleCancelSubscription = async () => {
    if (!subscription?.id) return;

    try {
      setProcessing(true);
      setError('');

      await subscriptionService?.cancelSubscription(subscription?.id, cancelReason);

      setShowCancelModal(false);
      onUpdate();
    } catch (err) {
      console.error('Error cancelling subscription:', err);
      setError(err?.message || 'Failed to cancel subscription');
    } finally {
      setProcessing(false);
    }
  };

  const handleToggleAutoRenew = async () => {
    if (!subscription?.id) return;

    try {
      setProcessing(true);
      setError('');

      await subscriptionService?.updateAutoRenew(subscription?.id, !subscription?.autoRenew);

      onUpdate();
    } catch (err) {
      console.error('Error updating auto-renew:', err);
      setError(err?.message || 'Failed to update auto-renew setting');
    } finally {
      setProcessing(false);
    }
  };

  const getUpgradeDowngradeLabel = (planTier) => {
    const planOrder = currentTierOrder?.[planTier];
    const currentOrder = currentTierOrder?.[currentTier];

    if (planOrder > currentOrder) return 'Upgrade';
    if (planOrder < currentOrder) return 'Downgrade';
    return 'Current Plan';
  };

  return (
    <div className="space-y-6">
      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-red-900">Error</p>
            <p className="text-sm text-red-700 mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Auto-Renew Toggle */}
      {subscription && subscription?.status === 'active' && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Auto-Renewal</h3>
              <p className="text-sm text-gray-600">
                {subscription?.autoRenew
                  ? 'Your subscription will automatically renew at the end of the billing period.' :'Auto-renewal is disabled. Your subscription will expire at the end of the billing period.'}
              </p>
            </div>
            <button
              onClick={handleToggleAutoRenew}
              disabled={processing}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                subscription?.autoRenew ? 'bg-blue-600' : 'bg-gray-300'
              } ${processing ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  subscription?.autoRenew ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
      )}

      {/* Available Plans */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Available Plans</h3>
          <p className="text-sm text-gray-600">Compare plans and upgrade to unlock more features</p>

          {/* Billing Cycle Toggle */}
          <div className="mt-4 flex items-center gap-4">
            <span className="text-sm text-gray-700">Billing Cycle:</span>
            <div className="flex gap-2">
              <button
                onClick={() => setSelectedBillingCycle('monthly')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedBillingCycle === 'monthly' ?'bg-blue-600 text-white' :'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setSelectedBillingCycle('annual')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedBillingCycle === 'annual' ?'bg-blue-600 text-white' :'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Annual (Save up to 20%)
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {availablePlans?.filter(plan => plan?.isActive)?.map((plan) => {
            const label = getUpgradeDowngradeLabel(plan?.tier);
            const isCurrent = plan?.id === subscription?.plan?.id;
            const price = selectedBillingCycle === 'monthly' ? plan?.monthlyPrice : plan?.annualPrice;

            return (
              <div
                key={plan?.id}
                className={`border rounded-lg p-4 ${
                  isCurrent ? 'border-blue-600 bg-blue-50' : 'border-gray-200'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  {plan?.tier !== 'free' && <Crown className="w-5 h-5 text-blue-600" />}
                  <h4 className="font-semibold text-gray-900">{plan?.name}</h4>
                </div>
                <div className="mb-3">
                  <div className="text-2xl font-bold text-gray-900">₹{price}</div>
                  <div className="text-xs text-gray-600">per {selectedBillingCycle === 'monthly' ? 'month' : 'year'}</div>
                </div>
                <ul className="space-y-1 mb-4">
                  {plan?.features?.slice(0, 3)?.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-1 text-xs text-gray-700">
                      <Check className="w-3 h-3 text-green-600 flex-shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                  {plan?.features?.length > 3 && (
                    <li className="text-xs text-gray-500">+{plan?.features?.length - 3} more</li>
                  )}
                </ul>
                <button
                  onClick={() => handleUpgrade(plan)}
                  disabled={isCurrent || plan?.tier === 'free'}
                  className={`w-full py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                    isCurrent
                      ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
                      : plan?.tier === 'free' ?'bg-gray-100 text-gray-700 cursor-default' :'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {isCurrent ? 'Current Plan' : label}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Cancel Subscription */}
      {subscription && subscription?.status === 'active' && subscription?.plan?.tier !== 'free' && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-start gap-4">
            <XCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Cancel Subscription</h3>
              <p className="text-sm text-gray-600 mb-4">
                Cancelling your subscription will downgrade you to the Free plan at the end of your current billing period.
                You'll retain access to premium features until then.
              </p>
              <button
                onClick={() => setShowCancelModal(true)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
              >
                Cancel Subscription
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-start gap-3 mb-4">
              <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Cancel Subscription?</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Are you sure you want to cancel your subscription? This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason for cancellation (optional)
              </label>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e?.target?.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Help us improve by sharing your feedback..."
              />
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowCancelModal(false);
                  setCancelReason('');
                  setError('');
                }}
                disabled={processing}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Keep Subscription
              </button>
              <button
                onClick={handleCancelSubscription}
                disabled={processing}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {processing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Cancelling...
                  </>
                ) : (
                  'Confirm Cancellation'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}