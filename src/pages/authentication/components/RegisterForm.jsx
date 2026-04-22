import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { useAuth } from '../../../context/AuthContext';
import { otpService } from '../../../services/otpService';
import { supabase } from '../../../lib/supabase';

const RegisterForm = ({ onSwitchToLogin, onVerifyEmail }) => {
  const { signUp } = useAuth();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'member'
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const roleOptions = [
    { value: 'member', label: 'Member - Individual Entrepreneur' },
    { value: 'business', label: 'Business - Business Owner' }
  ];

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData?.fullName?.trim()) {
      newErrors.fullName = 'Full name is required';
    }
    
    if (!formData?.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/?.test(formData?.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    if (!formData?.password) {
      newErrors.password = 'Password is required';
    } else if (formData?.password?.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/?.test(formData?.password)) {
      newErrors.password = 'Password must contain uppercase, lowercase, number, and special character';
    }
    
    if (!formData?.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData?.password !== formData?.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors)?.length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e?.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors?.[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSelectChange = (value) => {
    setFormData(prev => ({
      ...prev,
      role: value
    }));
    if (errors?.role) {
      setErrors(prev => ({ ...prev, role: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    setErrors({});

    try {
      // Step 1: Create user account via Edge Function (bypasses email confirmation)
      const { data: signupData, error: signupError } = await supabase?.functions?.invoke('signup-user', {
        body: {
          email: formData?.email,
          password: formData?.password,
          fullName: formData?.fullName,
          role: formData?.role
        }
      });
      
      if (signupError || !signupData?.success) {
        setErrors({
          email: signupData?.error || signupError?.message || 'Failed to create account. Please try again.'
        });
        return;
      }

      if (signupData?.user) {
        // Step 2: Send OTP to email
        try {
          const otpResult = await otpService?.sendOTP(
            formData?.email,
            formData?.fullName
          );

          if (otpResult?.success) {
            // Navigate to OTP verification
            onVerifyEmail(formData?.email);
          } else {
            // OTP failed but user created - redirect to login
            console.warn('OTP sending failed:', otpResult?.error);
            
            // Show success message and redirect to login
            alert('Account created successfully! Please check your email for verification or proceed to login.');
            onSwitchToLogin();
          }
        } catch (otpError) {
          // Edge function error - handle gracefully
          console.error('Edge function error:', otpError);
          
          // User account is created, just redirect to login
          alert('Account created successfully! You can now log in with your credentials.');
          onSwitchToLogin();
        }
      }
    } catch (err) {
      console.error('Signup error:', err);
      
      // Check if it's an edge function error
      if (err?.message?.includes('edge function') || err?.message?.includes('non-2xx')) {
        // User might be created, redirect to login
        alert('Account may have been created. Please try logging in.');
        onSwitchToLogin();
      } else {
        setErrors({
          email: err?.message || 'An error occurred. Please try again.'
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-foreground">Create Account</h2>
        <p className="text-sm text-muted-foreground">
          Join the J4E community and start networking
        </p>
      </div>

      {/* Email Confirmation Notice */}
      <div className="p-4 bg-accent/10 border border-accent/20 rounded-lg flex items-start gap-3">
        <Icon name="Info" size={20} color="var(--color-accent)" />
        <p className="text-sm text-muted-foreground">
          After signing up, you will receive a 6-digit verification code via email. Please check your inbox to complete registration.
        </p>
      </div>

      <div>
        <Input
          label="Full Name"
          type="text"
          name="fullName"
          placeholder="Enter your full name"
          value={formData?.fullName}
          onChange={handleChange}
          error={errors?.fullName}
          required
        />
      </div>

      <div>
        <Input
          label="Email Address"
          type="email"
          name="email"
          placeholder="Enter your email"
          value={formData?.email}
          onChange={handleChange}
          error={errors?.email}
          required
        />
      </div>

      <div>
        <Select
          label="I am a"
          name="role"
          value={formData?.role}
          onChange={handleSelectChange}
          options={roleOptions}
          required
        />
      </div>

      <div>
        <Input
          label="Password"
          type="password"
          name="password"
          placeholder="Create a strong password"
          value={formData?.password}
          onChange={handleChange}
          error={errors?.password}
          required
        />
        <p className="mt-1 text-xs text-muted-foreground">
          Must be 8+ characters with uppercase, lowercase, number, and special character
        </p>
      </div>

      <div>
        <Input
          label="Confirm Password"
          type="password"
          name="confirmPassword"
          placeholder="Re-enter your password"
          value={formData?.confirmPassword}
          onChange={handleChange}
          error={errors?.confirmPassword}
          required
        />
      </div>

      <Button
        type="submit"
        variant="default"
        fullWidth
        loading={isLoading}
      >
        Create Account
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="font-medium text-primary hover:text-primary/80 transition-smooth"
        >
          Sign in
        </button>
      </p>
    </form>
  );
};

export default RegisterForm;