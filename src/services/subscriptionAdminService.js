import { supabase } from '../lib/supabase';

/**
 * Subscription Admin Service - Admin-only operations for managing subscription plans
 * Converts between snake_case (database) and camelCase (React)
 */

const subscriptionAdminService = {
  /**
   * Get all subscription plans (including inactive)
   * @returns {Promise<Array>} Array of all subscription plans
   */
  async getAllPlans() {
    try {
      const { data, error } = await supabase?.from('subscription_plans')?.select('*')?.order('display_order', { ascending: true });

      if (error) throw error;

      return data?.map(plan => ({
        id: plan?.id,
        name: plan?.name,
        tier: plan?.tier,
        description: plan?.description,
        monthlyPrice: plan?.monthly_price,
        annualPrice: plan?.annual_price,
        features: plan?.features || [],
        userLimit: plan?.user_limit,
        displayOrder: plan?.display_order,
        isActive: plan?.is_active,
        createdAt: plan?.created_at,
        updatedAt: plan?.updated_at
      })) || [];
    } catch (error) {
      console.error('Error fetching all subscription plans:', error);
      throw error;
    }
  },

  /**
   * Create a new subscription plan
   * @param {Object} planData - Plan data
   * @returns {Promise<Object>} Created plan
   */
  async createPlan(planData) {
    try {
      const { data, error } = await supabase?.from('subscription_plans')?.insert({
          name: planData?.name,
          tier: planData?.tier,
          description: planData?.description,
          monthly_price: planData?.monthlyPrice,
          annual_price: planData?.annualPrice,
          features: planData?.features || [],
          user_limit: planData?.userLimit,
          display_order: planData?.displayOrder || 0,
          is_active: planData?.isActive !== undefined ? planData?.isActive : true
        })?.select()?.single();

      if (error) throw error;

      return {
        id: data?.id,
        name: data?.name,
        tier: data?.tier,
        monthlyPrice: data?.monthly_price,
        annualPrice: data?.annual_price
      };
    } catch (error) {
      console.error('Error creating subscription plan:', error);
      throw error;
    }
  },

  /**
   * Update a subscription plan
   * @param {string} planId - Plan ID
   * @param {Object} planData - Updated plan data
   * @returns {Promise<Object>} Updated plan
   */
  async updatePlan(planId, planData) {
    try {
      const updateData = {};
      
      if (planData?.name !== undefined) updateData.name = planData?.name;
      if (planData?.tier !== undefined) updateData.tier = planData?.tier;
      if (planData?.description !== undefined) updateData.description = planData?.description;
      if (planData?.monthlyPrice !== undefined) updateData.monthly_price = planData?.monthlyPrice;
      if (planData?.annualPrice !== undefined) updateData.annual_price = planData?.annualPrice;
      if (planData?.features !== undefined) updateData.features = planData?.features;
      if (planData?.userLimit !== undefined) updateData.user_limit = planData?.userLimit;
      if (planData?.displayOrder !== undefined) updateData.display_order = planData?.displayOrder;
      if (planData?.isActive !== undefined) updateData.is_active = planData?.isActive;

      const { data, error } = await supabase?.from('subscription_plans')?.update(updateData)?.eq('id', planId)?.select()?.single();

      if (error) throw error;

      return {
        id: data?.id,
        name: data?.name,
        tier: data?.tier,
        isActive: data?.is_active
      };
    } catch (error) {
      console.error('Error updating subscription plan:', error);
      throw error;
    }
  },

  /**
   * Delete a subscription plan
   * @param {string} planId - Plan ID
   * @returns {Promise<void>}
   */
  async deletePlan(planId) {
    try {
      const { error } = await supabase?.from('subscription_plans')?.delete()?.eq('id', planId);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting subscription plan:', error);
      throw error;
    }
  },

  /**
   * Get subscription analytics
   * @returns {Promise<Object>} Subscription statistics
   */
  async getSubscriptionAnalytics() {
    try {
      const [subscriptionsResult, paymentsResult, plansResult] = await Promise.all([
        supabase?.from('user_subscriptions')?.select('id, status', { count: 'exact', head: false }),
        supabase?.from('subscription_payments')?.select('amount, payment_status', { count: 'exact', head: false }),
        supabase?.from('subscription_plans')?.select('id', { count: 'exact', head: true })
      ]);

      const activeSubscriptions = subscriptionsResult?.data?.filter(s => s?.status === 'active')?.length || 0;
      const totalRevenue = paymentsResult?.data
        ?.filter(p => p?.payment_status === 'completed')
        ?.reduce((sum, p) => sum + parseFloat(p?.amount || 0), 0) || 0;

      return {
        totalSubscriptions: subscriptionsResult?.count || 0,
        activeSubscriptions,
        totalPlans: plansResult?.count || 0,
        totalRevenue: totalRevenue?.toFixed(2),
        totalPayments: paymentsResult?.count || 0
      };
    } catch (error) {
      console.error('Error fetching subscription analytics:', error);
      throw error;
    }
  },

  /**
   * Get all user subscriptions with details
   * @returns {Promise<Array>} Array of user subscriptions
   */
  async getAllUserSubscriptions() {
    try {
      const { data, error } = await supabase?.from('user_subscriptions')?.select(`
          *,
          profiles!user_subscriptions_user_id_fkey (full_name, email),
          subscription_plans (name, tier)
        `)?.order('created_at', { ascending: false });

      if (error) throw error;

      return data?.map(sub => ({
        id: sub?.id,
        userId: sub?.user_id,
        userName: sub?.profiles?.full_name || 'Unknown',
        userEmail: sub?.profiles?.email || '',
        planName: sub?.subscription_plans?.name || 'Unknown Plan',
        planTier: sub?.subscription_plans?.tier || '',
        status: sub?.status,
        billingCycle: sub?.billing_cycle,
        startDate: sub?.start_date,
        endDate: sub?.end_date,
        createdAt: sub?.created_at
      })) || [];
    } catch (error) {
      console.error('Error fetching all user subscriptions:', error);
      throw error;
    }
  }
};

export default subscriptionAdminService;