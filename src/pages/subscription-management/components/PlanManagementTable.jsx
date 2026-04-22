import React, { useState } from 'react';
import { Edit2, Trash2, Eye, EyeOff } from 'lucide-react';
import subscriptionAdminService from '../../../services/subscriptionAdminService';

/**
 * Plan Management Table Component
 * Displays subscription plans with edit/delete actions
 */
export default function PlanManagementTable({ plans, onEdit, onRefresh }) {
  const [deleting, setDeleting] = useState(null);

  const handleToggleActive = async (plan) => {
    try {
      await subscriptionAdminService?.updatePlan(plan?.id, {
        isActive: !plan?.isActive
      });
      onRefresh();
    } catch (err) {
      console.error('Error toggling plan status:', err);
      alert('Failed to update plan status');
    }
  };

  const handleDelete = async (planId) => {
    if (!confirm('Are you sure you want to delete this plan? This action cannot be undone.')) {
      return;
    }

    try {
      setDeleting(planId);
      await subscriptionAdminService?.deletePlan(planId);
      onRefresh();
    } catch (err) {
      console.error('Error deleting plan:', err);
      alert('Failed to delete plan. It may have active subscriptions.');
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="p-6">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Plan Name</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Tier</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Monthly Price</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Annual Price</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Status</th>
              <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {plans?.map((plan) => (
              <tr key={plan?.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-4 px-4">
                  <div>
                    <p className="font-medium text-gray-900">{plan?.name}</p>
                    <p className="text-sm text-gray-500 line-clamp-1">{plan?.description}</p>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
                    {plan?.tier}
                  </span>
                </td>
                <td className="py-4 px-4 text-gray-900">₹{plan?.monthlyPrice}</td>
                <td className="py-4 px-4 text-gray-900">₹{plan?.annualPrice}</td>
                <td className="py-4 px-4">
                  <button
                    onClick={() => handleToggleActive(plan)}
                    className="flex items-center gap-1 text-sm"
                  >
                    {plan?.isActive ? (
                      <>
                        <Eye className="w-4 h-4 text-green-600" />
                        <span className="text-green-600">Active</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-400">Inactive</span>
                      </>
                    )}
                  </button>
                </td>
                <td className="py-4 px-4">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => onEdit(plan)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Edit plan"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(plan?.id)}
                      disabled={deleting === plan?.id}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                      title="Delete plan"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {plans?.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            No subscription plans found. Create your first plan to get started.
          </div>
        )}
      </div>
    </div>
  );
}