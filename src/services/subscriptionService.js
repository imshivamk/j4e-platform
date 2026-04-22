import { supabase } from '../lib/supabase';

/**
 * Subscription Service - Handles subscription plans and user subscriptions
 * Converts between snake_case (database) and camelCase (React)
 */

const subscriptionService = {
  /**
   * Get all active subscription plans
   * @returns {Promise<Array>} Array of subscription plans
   */
  async getActivePlans() {
    try {
      const { data, error } = await supabase?.from('subscription_plans')?.select('*')?.eq('is_active', true)?.order('display_order', { ascending: true });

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
      console.error('Error fetching subscription plans:', error);
      throw error;
    }
  },

  /**
   * Get user's current subscription
   * @param {string} userId - User ID
   * @returns {Promise<Object|null>} Current subscription or null
   */
  async getUserSubscription(userId) {
    try {
      const { data, error } = await supabase?.from('user_subscriptions')?.select(`*,subscription_plans (*)`)?.eq('user_id', userId)?.eq('status', 'active')?.order('created_at', { ascending: false })?.limit(1)?.maybeSingle();

      if (error) throw error;

      if (!data) return null;

      return {
        id: data?.id,
        userId: data?.user_id,
        planId: data?.plan_id,
        status: data?.status,
        billingCycle: data?.billing_cycle,
        startDate: data?.start_date,
        endDate: data?.end_date,
        autoRenew: data?.auto_renew,
        razorpaySubscriptionId: data?.razorpay_subscription_id,
        plan: data?.subscription_plans ? {
          id: data?.subscription_plans?.id,
          name: data?.subscription_plans?.name,
          tier: data?.subscription_plans?.tier,
          monthlyPrice: data?.subscription_plans?.monthly_price,
          annualPrice: data?.subscription_plans?.annual_price,
          features: data?.subscription_plans?.features || []
        } : null
      };
    } catch (error) {
      console.error('Error fetching user subscription:', error);
      throw error;
    }
  },

  /**
   * Create a new subscription
   * @param {Object} subscriptionData - Subscription data
   * @returns {Promise<Object>} Created subscription
   */
  async createSubscription(subscriptionData) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase?.from('user_subscriptions')?.insert({
          user_id: user?.id,
          plan_id: subscriptionData?.planId,
          billing_cycle: subscriptionData?.billingCycle,
          status: 'pending',
          razorpay_subscription_id: subscriptionData?.razorpaySubscriptionId || null
        })?.select()?.single();

      if (error) throw error;

      return {
        id: data?.id,
        userId: data?.user_id,
        planId: data?.plan_id,
        status: data?.status,
        billingCycle: data?.billing_cycle,
        createdAt: data?.created_at
      };
    } catch (error) {
      console.error('Error creating subscription:', error);
      throw error;
    }
  },

  /**
   * Create payment record
   * @param {Object} paymentData - Payment data
   * @returns {Promise<Object>} Created payment
   */
  async createPayment(paymentData) {
    try {
      const { data: { user } } = await supabase?.auth?.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase?.from('subscription_payments')?.insert({
          subscription_id: paymentData?.subscriptionId,
          user_id: user?.id,
          amount: paymentData?.amount,
          currency: paymentData?.currency || 'INR',
          payment_status: paymentData?.paymentStatus || 'pending',
          razorpay_order_id: paymentData?.razorpayOrderId,
          razorpay_payment_id: paymentData?.razorpayPaymentId,
          razorpay_signature: paymentData?.razorpaySignature,
          payment_method: paymentData?.paymentMethod
        })?.select()?.single();

      if (error) throw error;

      return {
        id: data?.id,
        subscriptionId: data?.subscription_id,
        amount: data?.amount,
        paymentStatus: data?.payment_status
      };
    } catch (error) {
      console.error('Error creating payment:', error);
      throw error;
    }
  },

  /**
   * Update subscription status
   * @param {string} subscriptionId - Subscription ID
   * @param {string} status - New status
   * @returns {Promise<Object>} Updated subscription
   */
  async updateSubscriptionStatus(subscriptionId, status) {
    try {
      const { data, error } = await supabase?.from('user_subscriptions')?.update({ status })?.eq('id', subscriptionId)?.select()?.single();

      if (error) throw error;

      return {
        id: data?.id,
        status: data?.status
      };
    } catch (error) {
      console.error('Error updating subscription status:', error);
      throw error;
    }
  },

  /**
   * Update payment status
   * @param {string} paymentId - Payment ID
   * @param {Object} updateData - Update data
   * @returns {Promise<Object>} Updated payment
   */
  async updatePaymentStatus(paymentId, updateData) {
    try {
      const { data, error } = await supabase?.from('subscription_payments')?.update({
          payment_status: updateData?.paymentStatus,
          razorpay_payment_id: updateData?.razorpayPaymentId,
          razorpay_signature: updateData?.razorpaySignature,
          paid_at: updateData?.paidAt || new Date()?.toISOString()
        })?.eq('id', paymentId)?.select()?.single();

      if (error) throw error;

      return {
        id: data?.id,
        paymentStatus: data?.payment_status
      };
    } catch (error) {
      console.error('Error updating payment status:', error);
      throw error;
    }
  },

  /**
   * Get user's payment history
   * @param {string} userId - User ID
   * @returns {Promise<Array>} Array of payments
   */
  async getUserPaymentHistory(userId) {
    try {
      const { data, error } = await supabase?.from('subscription_payments')?.select(`
          *,
          user_subscriptions (
            id,
            billing_cycle,
            subscription_plans (
              name,
              tier
            )
          )
        `)?.eq('user_id', userId)?.order('created_at', { ascending: false });

      if (error) throw error;

      return data?.map(payment => ({
        id: payment?.id,
        subscriptionId: payment?.subscription_id,
        amount: payment?.amount,
        currency: payment?.currency,
        paymentStatus: payment?.payment_status,
        paymentMethod: payment?.payment_method,
        razorpayPaymentId: payment?.razorpay_payment_id,
        paidAt: payment?.paid_at,
        createdAt: payment?.created_at,
        planName: payment?.user_subscriptions?.subscription_plans?.name,
        billingCycle: payment?.user_subscriptions?.billing_cycle
      })) || [];
    } catch (error) {
      console.error('Error fetching payment history:', error);
      throw error;
    }
  },

  /**
   * Cancel user subscription
   * @param {string} subscriptionId - Subscription ID
   * @param {string} reason - Cancellation reason
   * @returns {Promise<Object>} Updated subscription
   */
  async cancelSubscription(subscriptionId, reason = '') {
    try {
      const { data, error } = await supabase?.from('user_subscriptions')?.update({
          status: 'cancelled',
          auto_renew: false,
          updated_at: new Date()?.toISOString()
        })?.eq('id', subscriptionId)?.select()?.single();

      if (error) throw error;

      return {
        id: data?.id,
        status: data?.status,
        autoRenew: data?.auto_renew
      };
    } catch (error) {
      console.error('Error cancelling subscription:', error);
      throw error;
    }
  },

  /**
   * Update subscription auto-renew setting
   * @param {string} subscriptionId - Subscription ID
   * @param {boolean} autoRenew - Auto-renew setting
   * @returns {Promise<Object>} Updated subscription
   */
  async updateAutoRenew(subscriptionId, autoRenew) {
    try {
      const { data, error } = await supabase?.from('user_subscriptions')?.update({ auto_renew: autoRenew })?.eq('id', subscriptionId)?.select()?.single();

      if (error) throw error;

      return {
        id: data?.id,
        autoRenew: data?.auto_renew
      };
    } catch (error) {
      console.error('Error updating auto-renew:', error);
      throw error;
    }
  },

  /**
   * Get all subscription plans for comparison
   * @returns {Promise<Array>} Array of all plans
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
        isActive: plan?.is_active
      })) || [];
    } catch (error) {
      console.error('Error fetching all plans:', error);
      throw error;
    }
  }
};

export default subscriptionService;