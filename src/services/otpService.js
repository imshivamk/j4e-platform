import { supabase } from '../lib/supabase';

export const otpService = {
  /**
   * Generate 6-digit OTP code
   */
  generateOTP() {
    return Math.floor(100000 + Math.random() * 900000)?.toString();
  },

  /**
   * Send OTP to email via Edge Function
   */
  async sendOTP(email, userName = '') {
    try {
      const otp = this.generateOTP();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000)?.toISOString(); // 10 minutes

      // Store OTP in database
      const { error: dbError } = await supabase?.from('email_otp_verification')?.insert({
          email,
          otp_code: otp,
          expires_at: expiresAt
        });

      if (dbError) throw dbError;

      // Send email via Edge Function
      const { data, error: emailError } = await supabase?.functions?.invoke('send-otp-email', {
        body: { email, otp, userName }
      });

      // Check for invocation errors first
      if (emailError) {
        console.error('Edge Function invocation error:', emailError);
        throw new Error(emailError?.message || 'Failed to send email');
      }

      // Check if the Edge Function returned an error in the response body
      // Edge Functions return data even on error (with success: false)
      if (!data || data?.success === false) {
        const errorMsg = data?.error || 'Failed to send OTP email. Please try again.';
        console.error('Edge Function returned error:', errorMsg);
        
        // Provide user-friendly error messages based on the error type
        if (errorMsg?.includes('not configured') || errorMsg?.includes('Email service')) {
          throw new Error('Email service is temporarily unavailable. Please contact support or try again later.');
        }
        
        if (errorMsg?.includes('Resend API error')) {
          throw new Error('Unable to send verification email. Please check your email address and try again.');
        }
        
        throw new Error(errorMsg);
      }

      return { 
        success: true, 
        message: 'OTP sent successfully',
        data
      };
    } catch (error) {
      console.error('Error sending OTP:', error);
      
      // Provide user-friendly error message
      let errorMessage = error?.message || 'Failed to send OTP';
      
      // Check for specific error patterns
      if (errorMessage?.includes('not configured') || errorMessage?.includes('Email service')) {
        errorMessage = 'Email service is not configured. Please contact the administrator to set up the RESEND_API_KEY in Supabase Edge Functions.';
      }
      
      return { 
        success: false, 
        error: errorMessage
      };
    }
  },

  /**
   * Verify OTP code
   */
  async verifyOTP(email, otpCode) {
    try {
      const { data, error } = await supabase?.rpc('verify_email_otp', {
        p_email: email,
        p_otp_code: otpCode
      });

      if (error) throw error;

      return data;
    } catch (error) {
      console.error('Error verifying OTP:', error);
      
      // Increment attempts on failed verification
      await supabase?.rpc('increment_otp_attempts', {
        p_email: email,
        p_otp_code: otpCode
      });

      return {
        success: false,
        message: error?.message || 'Invalid OTP code'
      };
    }
  },

  /**
   * Resend OTP (generates new code)
   */
  async resendOTP(email, userName = '') {
    try {
      // Mark previous OTPs as expired
      await supabase?.from('email_otp_verification')?.update({ verified: true })?.eq('email', email)?.eq('verified', false);

      // Send new OTP
      return await this.sendOTP(email, userName);
    } catch (error) {
      console.error('Error resending OTP:', error);
      return {
        success: false,
        error: error?.message || 'Failed to resend OTP'
      };
    }
  },

  /**
   * Check if email has pending OTP
   */
  async hasPendingOTP(email) {
    try {
      const { data, error } = await supabase?.from('email_otp_verification')?.select('id, expires_at, attempts, max_attempts')?.eq('email', email)?.eq('verified', false)?.gt('expires_at', new Date()?.toISOString())?.order('created_at', { ascending: false })?.limit(1)?.single();

      if (error && error?.code !== 'PGRST116') throw error;

      return {
        hasPending: !!data,
        expiresAt: data?.expires_at,
        remainingAttempts: data ? data?.max_attempts - data?.attempts : 0
      };
    } catch (error) {
      console.error('Error checking pending OTP:', error);
      return { hasPending: false, remainingAttempts: 0 };
    }
  }
};