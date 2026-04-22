import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Package, Plus, TrendingUp, Users, DollarSign, CreditCard } from 'lucide-react';
import Header from '../../components/ui/Header';
import subscriptionAdminService from '../../services/subscriptionAdminService';
import PlanManagementTable from './components/PlanManagementTable';
import SubscriptionAnalytics from './components/SubscriptionAnalytics';
import PlanFormModal from './components/PlanFormModal';
import Icon from '../../components/AppIcon';


/**
 * Subscription Management Page
 * Admin interface for managing subscription plans and viewing analytics
 */
export default function SubscriptionManagement() {
  const [activeTab, setActiveTab] = useState('plans');
  const [plans, setPlans] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const [plansData, analyticsData] = await Promise.all([
        subscriptionAdminService?.getAllPlans(),
        subscriptionAdminService?.getSubscriptionAnalytics()
      ]);

      setPlans(plansData);
      setAnalytics(analyticsData);
    } catch (err) {
      console.error('Error loading subscription data:', err);
      setError(err?.message || 'Failed to load subscription data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePlan = () => {
    setEditingPlan(null);
    setShowPlanModal(true);
  };

  const handleEditPlan = (plan) => {
    setEditingPlan(plan);
    setShowPlanModal(true);
  };

  const handlePlanSaved = () => {
    setShowPlanModal(false);
    setEditingPlan(null);
    loadData();
  };

  const tabs = [
    { id: 'plans', label: 'Subscription Plans', icon: Package },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp }
  ];

  return (
    <>
      <Helmet>
        <title>Subscription Management - Admin</title>
        <meta name="description" content="Manage subscription plans and view analytics" />
      </Helmet>
      <div className="min-h-screen bg-gray-50">
        <Header />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Page Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <Package className="w-8 h-8 text-blue-600" />
                  <h1 className="text-3xl font-bold text-gray-900">Subscription Management</h1>
                </div>
                <p className="text-gray-600">
                  Manage subscription plans, pricing, and view subscription analytics
                </p>
              </div>
              {activeTab === 'plans' && (
                <button
                  onClick={handleCreatePlan}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="w-5 h-5" />
                  Create Plan
                </button>
              )}
            </div>
          </div>

          {/* Quick Stats */}
          {analytics && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-600">Total Plans</p>
                  <Package className="w-5 h-5 text-blue-600" />
                </div>
                <p className="text-2xl font-bold text-gray-900">{analytics?.totalPlans}</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-600">Active Subscriptions</p>
                  <Users className="w-5 h-5 text-green-600" />
                </div>
                <p className="text-2xl font-bold text-gray-900">{analytics?.activeSubscriptions}</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-600">Total Revenue</p>
                  <DollarSign className="w-5 h-5 text-purple-600" />
                </div>
                <p className="text-2xl font-bold text-gray-900">₹{analytics?.totalRevenue}</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-600">Total Payments</p>
                  <CreditCard className="w-5 h-5 text-orange-600" />
                </div>
                <p className="text-2xl font-bold text-gray-900">{analytics?.totalPayments}</p>
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="bg-white rounded-lg shadow-sm mb-6">
            <div className="border-b border-gray-200">
              <nav className="flex -mb-px">
                {tabs?.map((tab) => {
                  const Icon = tab?.icon;
                  return (
                    <button
                      key={tab?.id}
                      onClick={() => setActiveTab(tab?.id)}
                      className={`flex items-center gap-2 px-6 py-4 border-b-2 font-medium text-sm transition-colors ${
                        activeTab === tab?.id
                          ? 'border-blue-600 text-blue-600' :'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      {tab?.label}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Tab Content */}
          <div className="bg-white rounded-lg shadow-sm">
            {loading ? (
              <div className="p-8 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : error ? (
              <div className="p-8 text-center text-red-600">{error}</div>
            ) : (
              <>
                {activeTab === 'plans' && (
                  <PlanManagementTable
                    plans={plans}
                    onEdit={handleEditPlan}
                    onRefresh={loadData}
                  />
                )}
                {activeTab === 'analytics' && (
                  <SubscriptionAnalytics analytics={analytics} />
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Plan Form Modal */}
      {showPlanModal && (
        <PlanFormModal
          plan={editingPlan}
          onClose={() => setShowPlanModal(false)}
          onSaved={handlePlanSaved}
        />
      )}
    </>
  );
}