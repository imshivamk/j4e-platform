import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

const ForgotPassword = ({ onBack, onResetSent }) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const validateEmail = () => {
    if (!email) {
      setError('Email is required');
      return false;
    }
    if (!/\S+@\S+\.\S+/?.test(email)) {
      setError('Please enter a valid email address');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    
    if (!validateEmail()) return;
    
    setIsLoading(true);
    
    setTimeout(() => {
      setIsLoading(false);
      onResetSent(email);
    }, 1500);
  };

  const handleChange = (e) => {
    setEmail(e?.target?.value);
    if (error) setError('');
  };

  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-smooth"
      >
        <Icon name="ArrowLeft" size={16} />
        Back to login
      </button>

      <div className="text-center space-y-2">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
          <Icon name="KeyRound" size={32} color="var(--color-primary)" />
        </div>
        <h3 className="text-xl font-semibold text-foreground">Forgot Password?</h3>
        <p className="text-sm text-muted-foreground">
          No worries! Enter your email address and we'll send you instructions to reset your password.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <Input
            label="Email Address"
            type="email"
            name="email"
            placeholder="Enter your registered email"
            value={email}
            onChange={handleChange}
            error={error}
            required
          />
        </div>

        <Button
          type="submit"
          variant="default"
          fullWidth
          loading={isLoading}
        >
          Send Reset Link
        </Button>
      </form>

      <div className="bg-muted/50 rounded-lg p-4">
        <div className="flex gap-3">
          <Icon name="Info" size={20} className="text-primary flex-shrink-0 mt-0.5" />
          <div className="text-sm text-muted-foreground">
            <p className="font-medium text-foreground mb-1">What happens next?</p>
            <ul className="space-y-1 list-disc list-inside">
              <li>Check your email inbox</li>
              <li>Click the reset link (valid for 1 hour)</li>
              <li>Create a new secure password</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;