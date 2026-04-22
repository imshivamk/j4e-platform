import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { otpService } from '../../../services/otpService';

const OTPVerification = ({ email, onBack }) => {
  const navigate = useNavigate();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const inputRefs = useRef([]);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [resendTimer]);

  useEffect(() => {
    inputRefs?.current?.[0]?.focus();
  }, []);

  const handleChange = (index, value) => {
    if (!/^\d*$/?.test(value)) return;
    
    const newOtp = [...otp];
    newOtp[index] = value?.slice(-1);
    setOtp(newOtp);
    setError('');
    
    if (value && index < 5) {
      inputRefs?.current?.[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e?.key === 'Backspace' && !otp?.[index] && index > 0) {
      inputRefs?.current?.[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e?.preventDefault();
    const pastedData = e?.clipboardData?.getData('text')?.slice(0, 6);
    if (!/^\d+$/?.test(pastedData)) return;
    
    const newOtp = pastedData?.split('');
    setOtp([...newOtp, ...Array(6 - newOtp?.length)?.fill('')]);
    inputRefs?.current?.[Math.min(pastedData?.length, 5)]?.focus();
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    
    const otpValue = otp?.join('');
    if (otpValue?.length !== 6) {
      setError('Please enter all 6 digits');
      return;
    }
    
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const result = await otpService?.verifyOTP(email, otpValue);

      if (result?.success) {
        setSuccess('Email verified successfully! Redirecting...');
        setTimeout(() => {
          navigate('/dashboard');
        }, 1500);
      } else {
        setError(result?.message || 'Invalid OTP code. Please try again.');
        setOtp(['', '', '', '', '', '']);
        inputRefs?.current?.[0]?.focus();
      }
    } catch (err) {
      setError('Verification failed. Please try again.');
      setOtp(['', '', '', '', '', '']);
      inputRefs?.current?.[0]?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (!canResend || isResending) return;
    
    setIsResending(true);
    setError('');
    setSuccess('');

    try {
      const result = await otpService?.resendOTP(email);

      if (result?.success) {
        setSuccess('New verification code sent to your email!');
        setResendTimer(60);
        setCanResend(false);
        setOtp(['', '', '', '', '', '']);
        inputRefs?.current?.[0]?.focus();
        
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(result?.error || 'Failed to resend code. Please try again.');
      }
    } catch (err) {
      setError('Failed to resend code. Please try again.');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-smooth"
      >
        <Icon name="ArrowLeft" size={16} />
        Back to registration
      </button>
      <div className="text-center space-y-2">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
          <Icon name="Mail" size={32} color="var(--color-primary)" />
        </div>
        <h3 className="text-xl font-semibold text-foreground">Verify Your Email</h3>
        <p className="text-sm text-muted-foreground">
          We've sent a 6-digit verification code to
          <br />
          <span className="font-medium text-foreground">{email}</span>
        </p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-foreground mb-3">
            Enter verification code
          </label>
          <div className="flex gap-2 justify-center">
            {otp?.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e?.target?.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                className={`w-12 h-12 text-center text-lg font-semibold border rounded-lg transition-smooth focus:outline-none focus:ring-2 focus:ring-ring ${
                  error
                    ? 'border-error bg-error/5' 
                    : success
                    ? 'border-success bg-success/5' :'border-border bg-background hover:border-primary/50'
                }`}
              />
            ))}
          </div>
          {error && (
            <p className="mt-2 text-sm text-error flex items-center gap-1 justify-center">
              <Icon name="AlertCircle" size={16} />
              {error}
            </p>
          )}
          {success && (
            <p className="mt-2 text-sm text-success flex items-center gap-1 justify-center">
              <Icon name="CheckCircle2" size={16} />
              {success}
            </p>
          )}
        </div>

        <Button
          type="submit"
          variant="default"
          fullWidth
          loading={isLoading}
        >
          Verify Email
        </Button>

        <div className="text-center">
          {canResend ? (
            <button
              type="button"
              onClick={handleResend}
              disabled={isResending}
              className="text-sm font-medium text-primary hover:text-primary/80 transition-smooth disabled:opacity-50"
            >
              {isResending ? 'Sending...' : 'Resend verification code'}
            </button>
          ) : (
            <p className="text-sm text-muted-foreground">
              Resend code in <span className="font-medium text-foreground">{resendTimer}s</span>
            </p>
          )}
        </div>
      </form>
      <div className="bg-muted/50 rounded-lg p-4">
        <div className="flex gap-3">
          <Icon name="Info" size={20} className="text-primary flex-shrink-0 mt-0.5" />
          <div className="text-sm text-muted-foreground">
            <p className="font-medium text-foreground mb-1">Didn't receive the code?</p>
            <ul className="space-y-1 list-disc list-inside">
              <li>Check your spam or junk folder</li>
              <li>Ensure {email} is correct</li>
              <li>Wait a few minutes for delivery</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OTPVerification;