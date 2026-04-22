import React from 'react';
import { Crown, Calendar, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

/**
 * Current Plan Section Component
 * Displays user's current subscription plan details
 */
export default function CurrentPlanSection({ subscription, onUpdate }) {
  if (!subscription) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-8 text-center">
        <div className="max-w-md mx-auto">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No Active Subscription
          </h3>
          <p className="text-gray-600 mb-6">
            You don't have an active subscription. Upgrade to unlock premium features.
          </p>
          <a
            href="/j4e-pro-packages"
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Crown className="w-5 h-5" />
            View Plans
          </a>
        </div>
      </div>
    );
  }

  const isActive = subscription?.status === 'active';
  const isCancelled = subscription?.status === 'cancelled';
  const isPending = subscription?.status === 'pending';

  return (
    <div className="space-y-6">
      {/* Current Plan Card */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Crown className="w-6 h-6" />
                <h2 className="text-2xl font-bold">{subscription?.plan?.name}</h2>
              </div>
              <p className="text-blue-100">
                {subscription?.billingCycle === 'monthly' ? 'Monthly' : 'Annual'} Plan
              </p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold">
                ₹{subscription?.billingCycle === 'monthly' ? subscription?.plan?.monthlyPrice : subscription?.plan?.annualPrice}
              </div>
              <div className="text-blue-100 text-sm">
                per {subscription?.billingCycle === 'monthly' ? 'month' : 'year'}
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {/* Status Badge */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">Status:</span>
            <span
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
                isActive
                  ? 'bg-green-100 text-green-800'
                  : isCancelled
                  ? 'bg-red-100 text-red-800' :'bg-yellow-100 text-yellow-800'
              }`}
            >
              {isActive && <CheckCircle className="w-3 h-3" />}
              {isCancelled && <XCircle className="w-3 h-3" />}
              {subscription?.status?.charAt(0)?.toUpperCase() + subscription?.status?.slice(1)}
            </span>
          </div>

          {/* Subscription Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-200">
            <div>
              <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                <Calendar className="w-4 h-4" />
                Start Date
              </div>
              <div className="text-gray-900 font-medium">
                {format(new Date(subscription?.startDate), 'MMM dd, yyyy')}
              </div>
            </div>

            {subscription?.endDate && (
              <div>
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                  <Calendar className="w-4 h-4" />
                  {isCancelled ? 'Expires On' : 'Next Renewal'}
                </div>
                <div className="text-gray-900 font-medium">
                  {format(new Date(subscription?.endDate), 'MMM dd, yyyy')}
                </div>
              </div>
            )}

            <div>
              <div className="text-sm text-gray-600 mb-1">Auto-Renew</div>
              <div className="text-gray-900 font-medium">
                {subscription?.autoRenew ? 'Enabled' : 'Disabled'}
              </div>
            </div>

            <div>
              <div className="text-sm text-gray-600 mb-1">Billing Cycle</div>
              <div className="text-gray-900 font-medium capitalize">
                {subscription?.billingCycle}
              </div>
            </div>
          </div>

          {/* Features List */}
          {subscription?.plan?.features && subscription?.plan?.features?.length > 0 && (
            <div className="pt-4 border-t border-gray-200">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Plan Features</h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {subscription?.plan?.features?.map((feature, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Cancellation Notice */}
      {isCancelled && subscription?.endDate && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-yellow-900">Subscription Cancelled</p>
            <p className="text-sm text-yellow-700 mt-1">
              Your subscription will remain active until {format(new Date(subscription?.endDate), 'MMM dd, yyyy')}.
              After this date, you'll be downgraded to the Free plan.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}