import React, { useState, useEffect } from 'react';
import { Users, TrendingUp } from 'lucide-react';
import subscriptionAdminService from '../../../services/subscriptionAdminService';

/**
 * Subscription Analytics Component
 * Displays subscription statistics and user subscription list
 */
export default function SubscriptionAnalytics({ analytics }) {
  const [userSubscriptions, setUserSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserSubscriptions();
  }, []);

  const loadUserSubscriptions = async () => {
    try {
      setLoading(true);
      const data = await subscriptionAdminService?.getAllUserSubscriptions();
      setUserSubscriptions(data);
    } catch (err) {
      console.error('Error loading user subscriptions:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString)?.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="p-6">
      {/* Analytics Summary */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-blue-600" />
          Subscription Overview
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-blue-700 mb-1">Total Subscriptions</p>
            <p className="text-2xl font-bold text-blue-900">{analytics?.totalSubscriptions}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-green-700 mb-1">Active Subscriptions</p>
            <p className="text-2xl font-bold text-green-900">{analytics?.activeSubscriptions}</p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <p className="text-sm text-purple-700 mb-1">Total Revenue</p>
            <p className="text-2xl font-bold text-purple-900">₹{analytics?.totalRevenue}</p>
          </div>
        </div>
      </div>

      {/* User Subscriptions List */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Users className="w-5 h-5 text-blue-600" />
          User Subscriptions
        </h3>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">User</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Plan</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Billing</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Start Date</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">End Date</th>
                </tr>
              </thead>
              <tbody>
                {userSubscriptions?.map((sub) => (
                  <tr key={sub?.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-4">
                      <div>
                        <p className="font-medium text-gray-900">{sub?.userName}</p>
                        <p className="text-sm text-gray-500">{sub?.userEmail}</p>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div>
                        <p className="font-medium text-gray-900">{sub?.planName}</p>
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 capitalize">
                          {sub?.planTier}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-gray-900 capitalize">{sub?.billingCycle}</td>
                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                          sub?.status === 'active' ?'bg-green-100 text-green-800'
                            : sub?.status === 'cancelled' ?'bg-red-100 text-red-800' :'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {sub?.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-gray-900">{formatDate(sub?.startDate)}</td>
                    <td className="py-4 px-4 text-gray-900">{formatDate(sub?.endDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {userSubscriptions?.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                No user subscriptions found.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}